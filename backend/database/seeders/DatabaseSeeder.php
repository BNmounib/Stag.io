<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\StudentProfile;
use App\Models\Company;
use App\Models\Offer;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Admin
        User::create([
            'name' => 'Admin Admin',
            'email' => 'admin@univ-setif.dz',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'status' => 'active',
        ]);

        // Student: Assia
        $assia = User::create([
            'name' => 'Assia Student',
            'email' => 'assia@example.com',
            'password' => Hash::make('password'),
            'role' => 'student',
            'status' => 'active',
        ]);

        StudentProfile::create([
            'user_id' => $assia->id,
            'full_name' => 'Assia Student',
            'wilaya' => '19 - Sétif',
            'speciality' => 'Cybersecurity',
            'university' => 'Université de Sétif 1',
            'summary' => 'Final year cybersecurity student at University of Setif, passionate about network security and ethical hacking.',
            'skills' => json_encode(['Python', 'Security', 'React', 'Linux']),
            'languages' => json_encode(['Arabic', 'English', 'French']),
            'strengths' => json_encode(['Analytical Thinking', 'Problem Solving', 'Teamwork']),
            'availability' => json_encode(['Available for PFE', 'Immediate Start']),
            'nationality' => 'Algerian',
            'student_id' => '22/2026/0042',
            'social_security_number' => '990519190123',
        ]);

        // Company: IT Company
        $itCompany = User::create([
            'name' => 'IT Company',
            'email' => 'itcompany@gmail.com',
            'password' => Hash::make('password'),
            'role' => 'company',
            'status' => 'active',
        ]);

        $company = Company::create([
            'user_id' => $itCompany->id,
            'name' => 'IT Company',
            'city' => '16 - Algiers',
            'description' => 'A leading software development company based in Algiers.',
            'sector' => 'Technology',
            'website' => 'https://itcompany.dz',
            'phone' => '021 23 45 67',
        ]);

        // Clean Offers
        Offer::create([
            'company_id' => $company->id,
            'title' => 'Software Engineer Intern',
            'description' => 'Join our team to build amazing web applications with Laravel and React.',
            'speciality' => 'Software Engineering',
            'wilaya' => '16 - Algiers',
            'internship_type' => 'PFE',
            'work_mode' => 'Hybrid',
            'tech' => json_encode(['Laravel', 'React', 'Docker']),
            'deadline' => now()->addMonths(3),
            'status' => 'open',
        ]);

        Offer::create([
            'company_id' => $company->id,
            'title' => 'Cybersecurity Analyst Intern',
            'description' => 'Help us secure our infrastructure and perform penetration testing.',
            'speciality' => 'Cybersecurity',
            'wilaya' => '16 - Algiers',
            'internship_type' => 'Summer Internship',
            'work_mode' => 'On-site',
            'tech' => json_encode(['Python', 'Kali Linux', 'Wireshark']),
            'deadline' => now()->addMonths(2),
            'status' => 'open',
        ]);
    }
}
