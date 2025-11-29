<?php

namespace Database\Factories;

use App\Models\School;
use Illuminate\Database\Eloquent\Factories\Factory;

class SchoolFactory extends Factory
{
    private static $schoolIndex = 0;

    public function definition()
    {
       $schools = [
    'مدرسة اليرموك الأساسية' => 'Al-Yarmouk Elementary School',
    'مدرسة الكرامة الثانوية' => 'Al-Karama High School',
    'مدرسة النهضة النموذجية' => 'Al-Nahda Model School',
    'مدرسة الأقصى الأساسية' => 'Al-Aqsa Elementary School',
    'مدرسة الفاروق الثانوية' => 'Al-Farouq High School',
    'مدرسة زيد بن حارثة الأساسية' => 'Zaid Bin Haritha Elementary School',
    'مدرسة الأمل النموذجية' => 'Al-Amal Model School',
    'مدرسة القادسية الأساسية' => 'Al-Qadisiyah Elementary School',
    'مدرسة الفرقان الثانوية' => 'Al-Furqan High School',
    'مدرسة النور الأساسية' => 'Al-Noor Elementary School',
    'مدرسة الفتح الثانوية' => 'Al-Fath High School',
    'مدرسة الرؤية النموذجية' => 'Al-Ru’ya Model School',
    'مدرسة الشروق الأساسية' => 'Al-Shorouq Elementary School',
    'مدرسة المهاجرين الثانوية' => 'Al-Muhajireen High School',
    'مدرسة بدر النموذجية' => 'Badr Model School',
    'مدرسة الحكمة الأساسية' => 'Al-Hikma Elementary School',
    'مدرسة المستقبل الثانوية' => 'Al-Mustaqbal High School',
    'مدرسة أجيال الغد الأساسية' => 'Ajyal Al-Ghad Elementary School',
    'مدرسة رياض العلم النموذجية' => 'Riyad Al-Ilm Model School',
    'مدرسة الأفق الجديدة الثانوية' => 'New Horizon High School',
];
$keys = array_keys($schools);


        $regions = ['قطاع غزة', 'الضفة الغربية', 'القدس'];

        $citiesByRegion = [
            'قطاع غزة' => ['غزة', 'جباليا', 'خان يونس', 'رفح', 'النصيرات', 'دير البلح', 'بيت لاهيا', 'بيت حانون'],
            'الضفة الغربية' => ['رام الله', 'البيرة', 'نابلس', 'الخليل', 'طولكرم', 'قلقيلية', 'جنين', 'سلفيت', 'بيت لحم', 'أريحا', 'طوباس'],
            'القدس' => ['القدس', 'العيزرية', 'أبو ديس', 'عناتا']
        ];

        $directorates = [
            'غزة', 'شمال غزة', 'الوسطى', 'خان يونس', 'رفح',
            'رام الله', 'نابلس', 'الخليل', 'طولكرم', 'جنين',
            'سلفيت', 'قلقيلية', 'بيت لحم', 'أريحا', 'طوباس', 'القدس'
        ];

        $types = ['primary', 'preparatory', 'secondary'];
        $genders = ['ذكور', 'إناث', 'مختلط'];
        $levels = ['أساسي', 'ثانوي', 'ابتدائي', 'إعدادي'];

        // -----------------------------
        // اختصار لاختيار مدرسة من القائمة
        // -----------------------------
        $index = self::$schoolIndex % count($schools);
        $schoolName = $keys[$index];
        $englishName = $schools[$schoolName];

        self::$schoolIndex++;

        $region = $this->faker->randomElement($regions);
        $city = $this->faker->randomElement($citiesByRegion[$region]);

        return [
            'name' => $schoolName,
            'english_name' => $englishName,

            'description' => $this->faker->sentence(10),

            // ✔ كما طلبت
            'logo' => "schools/logos/School " . 1 . ".png",
            'cover_image' => "schools/coverImages/School " . 2 . ".jpg",

            'address' => $city . ' - ' . $this->faker->streetName(),
            'region' => $region,
            'city' => $city,
            'directorate' => $this->faker->randomElement($directorates),

            'latitude' => $this->faker->latitude(31.0, 32.0),
            'longitude' => $this->faker->longitude(34.0, 35.0),

            'type' => $this->faker->randomElement($types),
            'gender' => $this->faker->randomElement($genders),
            'ownership' => $this->faker->randomElement(['وزارة التربية', 'مجلس إدارة', 'القطاع الخاص']),
            'school_type' => $this->faker->randomElement(['تقليدية', 'حديثة']),
            'level' => $this->faker->randomElement($levels),

            'principal_name' => $this->faker->name(),
            'students_count' => $this->faker->numberBetween(200, 1500),
            'teachers_count' => $this->faker->numberBetween(10, 120),
            'totalClasses' => $this->faker->numberBetween(6, 40),

            'established' => $this->faker->year(),
            'rating' => $this->faker->randomFloat(1, 2.5, 5.0),
            'reviews_count' => $this->faker->numberBetween(5, 500),

            'phone' => '059' . $this->faker->numberBetween(1000000, 9999999),
            'email' => $this->faker->unique()->safeEmail(),
            'website' => 'https://school-' . $this->faker->unique()->numberBetween(1, 9999) . '.ps',

            'certifications' => 'ISO 9001',
            'features' => json_encode($this->faker->randomElements([
                'مختبر علوم', 'مختبر حاسوب', 'مكتبة', 'ملعب', 'قاعة مؤتمرات'
            ], 3)),

            'is_active' => true,
            'is_featured' => $this->faker->boolean(20),

            'created_at' => now(),
            'updated_at' => now(),
        ];
    }
}
