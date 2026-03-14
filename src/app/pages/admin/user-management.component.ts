import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, User } from '../../services/auth.service';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-management.component.html',
  styleUrl: './user-management.component.css'
})
export class UserManagementComponent implements OnInit {
  users: User[] = [];
  currentUser: User | null = null;
  isAddingUser = false;
  isEditingUser = false;
  selectedUser: User | null = null;
  
  newUser = {
    name: '',
    email: '',
    role: 'agriculture_officer' as 'admin' | 'agriculture_officer',
    password: '',
    isActive: true
  };

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.getCurrentUser().subscribe(user => {
      this.currentUser = user;
      if (!user || user.role !== 'admin') {
        this.router.navigate(['/login']);
        return;
      }
      this.loadUsers();
    });
  }

  loadUsers(): void {
    this.users = this.authService.getAllUsers();
  }

  showAddUserForm(): void {
    this.isAddingUser = true;
    this.isEditingUser = false;
    this.resetNewUser();
  }

  showEditUserForm(user: User): void {
    this.isEditingUser = true;
    this.isAddingUser = false;
    this.selectedUser = user;
    this.newUser = {
      name: user.name,
      email: user.email,
      role: user.role,
      password: '',
      isActive: user.isActive
    };
  }

  cancelForm(): void {
    this.isAddingUser = false;
    this.isEditingUser = false;
    this.selectedUser = null;
    this.resetNewUser();
  }

  resetNewUser(): void {
    this.newUser = {
      name: '',
      email: '',
      role: 'agriculture_officer',
      password: '',
      isActive: true
    };
  }

  addUser(): void {
    if (!this.newUser.name || !this.newUser.email || !this.newUser.password) {
      alert('Please fill in all required fields');
      return;
    }

    const success = this.authService.addUser(this.newUser);
    if (success) {
      this.loadUsers();
      this.cancelForm();
      alert('User added successfully');
    } else {
      alert('Failed to add user');
    }
  }

  updateUser(): void {
    if (!this.selectedUser || !this.newUser.name || !this.newUser.email) {
      alert('Please fill in all required fields');
      return;
    }

    const updates: Partial<User> = {
      name: this.newUser.name,
      email: this.newUser.email,
      role: this.newUser.role,
      isActive: this.newUser.isActive
    };

    // Only update password if a new one is provided
    if (this.newUser.password) {
      updates.password = this.newUser.password;
    }

    const success = this.authService.updateUser(this.selectedUser.id, updates);
    if (success) {
      this.loadUsers();
      this.cancelForm();
      alert('User updated successfully');
    } else {
      alert('Failed to update user');
    }
  }

  toggleUserStatus(userId: string): void {
    const success = this.authService.toggleUserStatus(userId);
    if (success) {
      this.loadUsers();
    } else {
      alert('Failed to update user status');
    }
  }

  deleteUser(userId: string): void {
    if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      const success = this.authService.deleteUser(userId);
      if (success) {
        this.loadUsers();
        alert('User deleted successfully');
      } else {
        alert('Failed to delete user');
      }
    }
  }

  getRoleDisplay(role: string): string {
    return role === 'admin' ? 'Admin' : 'Agriculture Officer';
  }

  getStatusDisplay(isActive: boolean): string {
    return isActive ? 'Active' : 'Inactive';
  }

  formatDate(dateString?: string): string {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  }
}
