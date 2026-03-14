import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'agriculture_officer';
  password?: string;
  registrationDate?: string;
  isActive: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  private isLoggedInSubject = new BehaviorSubject<boolean>(false);

  // Mock users database
  private users: User[] = [
    {
      id: '1',
      name: 'John Admin',
      email: 'admin@sisal.com',
      role: 'admin',
      password: 'admin123',
      registrationDate: new Date().toISOString(),
      isActive: true
    },
    {
      id: '2',
      name: 'Jane Officer',
      email: 'officer@sisal.com',
      role: 'agriculture_officer',
      password: 'officer123',
      registrationDate: new Date().toISOString(),
      isActive: true
    }
  ];

  constructor() {
    // Check if user is logged in from localStorage
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      this.currentUserSubject.next(JSON.parse(storedUser));
      this.isLoggedInSubject.next(true);
    }
  }

  login(email: string, password: string): Observable<boolean> {
    return new Observable(observer => {
      const user = this.users.find(u => u.email === email && u.password === password);
      
      if (user && user.isActive) {
        // Remove password from stored user object
        const { password: _, ...userWithoutPassword } = user;
        localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
        this.currentUserSubject.next(userWithoutPassword);
        this.isLoggedInSubject.next(true);
        observer.next(true);
        observer.complete();
      } else {
        observer.next(false);
        observer.complete();
      }
    });
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
    this.isLoggedInSubject.next(false);
  }

  getCurrentUser(): Observable<User | null> {
    return this.currentUserSubject.asObservable();
  }

  isLoggedIn(): Observable<boolean> {
    return this.isLoggedInSubject.asObservable();
  }

  getCurrentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  isAdmin(): boolean {
    const user = this.getCurrentUserValue();
    return user?.role === 'admin';
  }

  isAgricultureOfficer(): boolean {
    const user = this.getCurrentUserValue();
    return user?.role === 'agriculture_officer';
  }

  hasRole(role: 'admin' | 'agriculture_officer'): boolean {
    const user = this.getCurrentUserValue();
    return user?.role === role;
  }

  // Admin methods for user management
  getAllUsers(): User[] {
    return this.users.map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });
  }

  addUser(user: Omit<User, 'id' | 'registrationDate'>): boolean {
    try {
      const newUser: User = {
        ...user,
        id: (this.users.length + 1).toString(),
        registrationDate: new Date().toISOString()
      };
      this.users.push(newUser);
      return true;
    } catch (error) {
      return false;
    }
  }

  updateUser(id: string, updates: Partial<User>): boolean {
    const index = this.users.findIndex(u => u.id === id);
    if (index !== -1) {
      this.users[index] = { ...this.users[index], ...updates };
      return true;
    }
    return false;
  }

  deleteUser(id: string): boolean {
    const index = this.users.findIndex(u => u.id === id);
    if (index !== -1) {
      this.users.splice(index, 1);
      return true;
    }
    return false;
  }

  toggleUserStatus(id: string): boolean {
    const user = this.users.find(u => u.id === id);
    if (user) {
      user.isActive = !user.isActive;
      return true;
    }
    return false;
  }
}
