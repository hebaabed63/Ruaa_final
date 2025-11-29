<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;
use Illuminate\Support\Str;

class ReportsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
   
        $reports = [];

        for ($i = 1; $i <= 5; $i++) {

            $submittedAt = Carbon::now()->subDays(rand(1, 60));
            $reviewedAt = (rand(0,1)) ? $submittedAt->copy()->addDays(rand(1,10)) : null;

            $reports[] = [
                'supervisor_id'   => 13,
                'school_id'       => 50,
                'title'           => 'تقرير رقم ' . $i,
                'description'     => 'وصف مختصر لمحتوى التقرير رقم ' . $i,
                'file_path'       => 'reports/report_' . $i . '.pdf',
                'status'          => $reviewedAt ? 'reviewed' : 'pending',
                'priority'        => rand(1, 3),
                'submitted_at'    => $submittedAt,
                'reviewed_at'     => null,
                'reviewed_by'     =>null,
                'review_comments' => $reviewedAt ? 'تعليق مراجعة للتقرير رقم ' . $i : null,
                'created_at'      => Carbon::now(),
                'updated_at'      => Carbon::now(),
            ];
        }

        DB::table('reports')->insert($reports);
    }
    }

