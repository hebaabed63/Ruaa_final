<?php

namespace Database\Seeders;

// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([


           //   SchoolsSeeder::class,
           //   UserSeeder::class,
      //    ParentChildrenSeeder::class,
           // StudentReportsSeeder::class,
           // ParentNotificationsSeeder::class,
         //  CriteriaSeeder::class,
         ReportsSeeder::class,
///////////////////////////////////////////////////
           // SchoolManagerSeeder::class,
         // SupervisorSchoolSeeder::class,
          //  CriteriaSeeder::class,
          //  EvaluationSeeder::class,
          //  ConversationSeeder::class,
          //  MediaGallerySeeder::class,
        ]);
    }
}
