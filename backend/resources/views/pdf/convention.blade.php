<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Internship Agreement - {{ $agreement->agreement_number }}</title>
    <style>
        @page {
            margin: 0;
        }
        body { 
            font-family: "Times New Roman", Times, serif; 
            margin: 0; 
            padding: 0; 
            font-size: 12pt; 
            color: #000;
            background: #fff;
        }
        .page-container {
            padding: 50pt;
            min-height: 100%;
        }
        .outer-border {
            border: 2pt solid #000;
            padding: 30pt;
            min-height: 750pt;
            position: relative;
        }
        .title-area { 
            text-align: center; 
            margin-bottom: 25pt; 
        }
        .title-area h1 { 
            margin: 0; 
            font-size: 22pt; 
            text-decoration: underline; 
            text-transform: uppercase;
        }
        .title-area h2 { 
            margin: 10pt 0; 
            font-size: 16pt; 
            font-weight: bold;
        }
        
        .header-table { 
            width: 100%; 
            margin-bottom: 25pt; 
            border-collapse: collapse; 
        }
        .header-box { 
            border: 1pt solid #000; 
            width: 45%; 
            padding: 12pt; 
            vertical-align: top; 
        }
        .header-and { 
            width: 10%; 
            text-align: center; 
            vertical-align: middle; 
            font-weight: bold; 
            font-size: 14pt; 
        }
        .box-title { 
            font-weight: bold; 
            border-bottom: 1pt solid #000; 
            margin-bottom: 8pt; 
            padding-bottom: 4pt; 
            text-align: center; 
            font-size: 13pt; 
        }
        
        .info-section { 
            border: 1pt solid #000; 
            width: 100%; 
            margin-bottom: 25pt; 
        }
        .info-title { 
            background: #f5f5f5; 
            border-bottom: 1pt solid #000; 
            padding: 8pt; 
            font-weight: bold; 
            text-align: center; 
            font-size: 13pt; 
            text-transform: uppercase;
        }
        .info-content { 
            padding: 15pt; 
        }
        .info-grid {
            width: 100%;
        }
        .info-grid td {
            padding: 4pt 0;
            vertical-align: top;
        }
        .info-label { 
            font-weight: bold; 
            width: 160pt; 
        }
        
        .issued-at { 
            margin-bottom: 25pt; 
            text-align: right; 
            font-weight: bold; 
            font-size: 12pt;
        }
        
        .signature-table { 
            width: 100%; 
            border-collapse: collapse; 
            margin-top: 20pt; 
        }
        .signature-box { 
            width: 33.33%; 
            padding: 5pt; 
            vertical-align: top; 
            text-align: center; 
        }
        .signature-label { 
            font-weight: bold; 
            margin-bottom: 10pt; 
            text-decoration: underline; 
            font-size: 11pt; 
        }
        .signature-space { 
            margin-top: 10pt; 
            height: 80pt; 
            border: 1pt dashed #ccc;
            display: table;
            width: 100%;
        }
        .signature-img-container {
            display: table-cell;
            vertical-align: middle;
            text-align: center;
        }
        .signature-img { 
            max-width: 110pt; 
            max-height: 70pt; 
        }
        .pending { 
            font-style: italic; 
            color: #888; 
            font-size: 10pt; 
            display: table-cell;
            vertical-align: middle;
        }
        
        .closing-text { 
            margin-top: 25pt; 
            text-align: center; 
            font-style: italic; 
            color: #333; 
            font-size: 11pt;
            border-top: 1pt solid #eee;
            padding-top: 15pt;
        }
        .bottom-banner {
            position: absolute;
            bottom: 20pt;
            left: 0;
            right: 0;
            text-align: center;
            font-size: 10pt;
            font-weight: bold;
            border-top: 2pt solid #000;
            padding-top: 10pt;
            margin: 0 30pt;
        }
    </style>
</head>
<body>
    <div class="page-container">
        <div class="outer-border">
            <div class="title-area">
                <h1>INTERNSHIP AGREEMENT</h1>
                <h2>BETWEEN</h2>
            </div>

            @if(($agreement->validation_status ?? '') === 'rejected')
                <div style="border: 2pt solid #000; padding: 10pt 12pt; margin-bottom: 18pt;">
                    <div style="font-weight: bold; text-transform: uppercase;">Rejected by administration</div>
                    @if($agreement->rejection_reason)
                        <div style="margin-top: 6pt;"><span style="font-weight: bold;">Reason:</span> {{ $agreement->rejection_reason }}</div>
                    @else
                        <div style="margin-top: 6pt; font-style: italic;">No rejection reason provided.</div>
                    @endif
                </div>
            @endif

            <table class="header-table">
                <tr>
                    <td class="header-box">
                        <div class="box-title">The University</div>
                        <div><strong>IFA / Université de Sétif 1</strong></div>
                        <div>Faculty: NTIC</div>
                        <div>Department: IFA</div>
                        <div>Constantine, Algeria</div>
                    </td>
                    <td class="header-and">AND</td>
                    <td class="header-box">
                        <div class="box-title">The Company</div>
                        <div><strong>{{ $company->name ?? '' }}</strong></div>
                        <div>Sector: {{ $company->sector ?? '' }}</div>
                        <div>Location: {{ $company->city ?? '' }}, {{ $company->address ?? '' }}</div>
                    </td>
                </tr>
            </table>

            <div class="info-section">
                <div class="info-title">STUDENT INFORMATION</div>
                <div class="info-content">
                    <table class="info-grid">
                        <tr>
                            <td class="info-label">Full name:</td>
                            <td>{{ $student->full_name ?? '' }}</td>
                            <td class="info-label">Faculty:</td>
                            <td>NTIC</td>
                        </tr>
                        <tr>
                            <td class="info-label">Department:</td>
                            <td>IFA</td>
                            <td class="info-label">Student ID:</td>
                            <td>{{ $student->student_id ?? 'N/A' }}</td>
                        </tr>
                        <tr>
                            <td class="info-label">Social Security Number:</td>
                            <td>{{ $student->social_security_number ?? 'N/A' }}</td>
                            <td class="info-label">Phone:</td>
                            <td>{{ $student->phone ?? '' }}</td>
                        </tr>
                        <tr>
                            <td class="info-label">Prepared diploma:</td>
                            <td>{{ $student->level ?? '' }}</td>
                            <td class="info-label">Internship topic:</td>
                            <td>{{ $offer->title ?? '' }}</td>
                        </tr>
                        <tr>
                            <td class="info-label">Pedagogical supervisor:</td>
                            <td>{{ $agreement->supervisor ?? 'Not assigned' }}</td>
                            <td class="info-label">Internship duration:</td>
                            <td>{{ $offer->duration ?? '' }}</td>
                        </tr>
                        <tr>
                            <td class="info-label">Internship start date:</td>
                            <td>{{ $agreement->start_date ? \Carbon\Carbon::parse($agreement->start_date)->format('d/m/Y') : 'To be defined' }}</td>
                            <td class="info-label">Internship end date:</td>
                            <td>{{ $agreement->end_date ? \Carbon\Carbon::parse($agreement->end_date)->format('d/m/Y') : 'To be defined' }}</td>
                        </tr>
                    </table>
                </div>
            </div>

            <div class="closing-text">
                Established in two original copies: one for the University and one for the Company.
            </div>

            <div class="issued-at">
                Issued at Constantine on: {{ date('d/m/Y') }}
            </div>

            <table class="signature-table">
                <tr>
                    <td class="signature-box">
                        <div class="signature-label">Student Signature</div>
                        <div class="signature-space">
                            @if($agreement->student_signature)
                                <div class="signature-img-container">
                                    <img src="{{ $agreement->student_signature }}" class="signature-img">
                                </div>
                            @else
                                <div class="pending">Pending</div>
                            @endif
                        </div>
                    </td>
                    <td class="signature-box">
                        <div class="signature-label">For the Company</div>
                        <div class="signature-space">
                            @if($agreement->company_signature)
                                <div class="signature-img-container">
                                    <img src="{{ $agreement->company_signature }}" class="signature-img">
                                </div>
                            @else
                                <div class="pending">Pending</div>
                            @endif
                        </div>
                    </td>
                    <td class="signature-box">
                        <div class="signature-label">For the University / Administration</div>
                        <div class="signature-space">
                            @if(($agreement->validation_status ?? '') !== 'rejected' && $agreement->admin_signature)
                                <div class="signature-img-container">
                                    <img src="{{ $agreement->admin_signature }}" class="signature-img">
                                </div>
                            @elseif(($agreement->validation_status ?? '') === 'rejected')
                                <div class="pending">Administration signature not available (rejected)</div>
                            @else
                                <div class="pending">Administration signature pending</div>
                            @endif
                        </div>
                    </td>
                </tr>
            </table>

            <div class="bottom-banner">
                STAG.IO - OFFICIAL INTERNSHIP MANAGEMENT PLATFORM
            </div>
        </div>
    </div>
</body>
</html>
