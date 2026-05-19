<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // 1) Change applications.status from enum to string
        DB::statement("ALTER TABLE applications MODIFY COLUMN status VARCHAR(50) DEFAULT 'pending'");

        // 2) Change internship_agreements.validation_status from enum to string
        DB::statement("ALTER TABLE internship_agreements MODIFY COLUMN validation_status VARCHAR(50) DEFAULT 'pending'");

        // 3) Add signature columns to internship_agreements
        Schema::table('internship_agreements', function (Blueprint $table) {
            $table->longText('company_signature')->nullable()->after('admin_signed_at');
            $table->timestamp('company_signed_at')->nullable()->after('company_signature');
            $table->longText('student_signature')->nullable()->after('company_signed_at');
            $table->timestamp('student_signed_at')->nullable()->after('student_signature');
        });

        // 4) Add data JSON column to stagio_notifications
        Schema::table('stagio_notifications', function (Blueprint $table) {
            $table->json('data')->nullable()->after('type');
        });
    }

    public function down(): void
    {
        Schema::table('internship_agreements', function (Blueprint $table) {
            $table->dropColumn(['company_signature', 'company_signed_at', 'student_signature', 'student_signed_at']);
        });

        Schema::table('stagio_notifications', function (Blueprint $table) {
            $table->dropColumn('data');
        });

        // Revert to enum (best effort)
        DB::statement("ALTER TABLE applications MODIFY COLUMN status ENUM('pending','accepted','rejected','interview','saved') DEFAULT 'pending'");
        DB::statement("ALTER TABLE internship_agreements MODIFY COLUMN validation_status ENUM('pending','validated','rejected') DEFAULT 'pending'");
    }
};
