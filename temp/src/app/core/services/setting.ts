import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface CompanyInfo {
    id: string;
    companyName: string;
    companyPhone: string;
    companyEmail: string;
    companyAddress: string;
    companyWebsite: string;
    companyLogo: string;
    role: 'ADMIN' | 'MEMBER';
}

export interface CreateCompanyPayload {
    name: string;
    phone?: string;
    email?: string;
    address?: string;
    website?: string;
}

export interface ProfileInfo {
    name: string;
    email: string;
    avatar?: string;
}

@Injectable({ providedIn: 'root' })
export class SettingsService {
    private api = `${environment.apiUrl}/settings`;
    constructor(private http: HttpClient) { }

    getCompany(): Observable<CompanyInfo> {
        return this.http.get<CompanyInfo>(
            `${environment.apiUrl}/company/me`
        );
    }

    createCompany(data: CreateCompanyPayload): Observable<any> {
        return this.http.post(`${environment.apiUrl}/company`, data);
    }

    /** Où envoyer l'utilisateur après connexion : création d'entreprise s'il n'en a pas. */
    postLoginTarget(): Observable<string> {
        return this.getCompany().pipe(
            map(() => '/dashboard'),
            catchError((e) =>
                of(e?.status === 404 ? '/settings/company/create' : '/dashboard'),
            ),
        );
    }

    updateCompany(data: Partial<CompanyInfo>): Observable<any> {
        return this.http.patch(
            `${environment.apiUrl}/company/me`,
            data
        );
    }
    getProfile(): Observable<ProfileInfo> {

        return this.http.get<ProfileInfo>(`${this.api}/profile`);
    }

    updateProfile(data: Partial<ProfileInfo>): Observable<any> {

        return this.http.patch(`${this.api}/profile`, data);
    }

    changePassword(currentPassword: string, newPassword: string): Observable<any> {

        return this.http.patch(`${this.api}/password`, { currentPassword, newPassword });
    }
}