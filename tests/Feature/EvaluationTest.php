<?php

namespace Tests\Feature;

use App\Models\Criterion;
use App\Models\Evaluation;
use App\Models\School;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;

class EvaluationTest extends TestCase
{
    use RefreshDatabase;

    protected $supervisor;
    protected $school;
    protected $criteria;

    protected function setUp(): void
    {
        parent::setUp();

        // Create a supervisor user
        $this->supervisor = User::factory()->create([
            'role' => 1, // Supervisor role
            'status' => 'active'
        ]);

        // Create a school
        $this->school = School::factory()->create();

        // Attach school to supervisor
        $this->supervisor->supervisedSchools()->attach($this->school->school_id);

        // Create evaluation criteria
 $this->criteria = Criterion::factory()->count(3)->create();

    }

    /** @test */
    public function supervisor_can_get_supervised_schools()
    {
        $response = $this->actingAs($this->supervisor)
            ->getJson('/api/supervisor/evaluations/schools');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'data' => [
                    '*' => ['school_id', 'name', 'english_name']
                ]
            ]);
    }

    /** @test */
    public function supervisor_can_get_evaluation_criteria()
    {
        $response = $this->actingAs($this->supervisor)
            ->getJson('/api/supervisor/evaluations/criteria');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'data' => [
                    '*' => ['criterion_id', 'name', 'description']
                ]
            ]);
    }

    /** @test */
    public function supervisor_can_submit_evaluation()
    {
        $evaluationData = [
            'school_id' => $this->school->school_id,
            'comment' => 'Test evaluation comment',
            'criteria' => [
                ['criterion_id' => $this->criteria[0]->criterion_id, 'score' => 8],
                ['criterion_id' => $this->criteria[1]->criterion_id, 'score' => 9],
                ['criterion_id' => $this->criteria[2]->criterion_id, 'score' => 7],
            ]
        ];

        $response = $this->actingAs($this->supervisor)
            ->postJson('/api/supervisor/evaluations/submit', $evaluationData);

        $response->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'message',
                'data' => [
                    'evaluation_id',
                    'school_id',
                    'supervisor_id',
                    'comment',
                    'criteria' => [
                        '*' => ['criterion_id', 'score']
                    ]
                ]
            ]);

        // Verify the evaluation was saved in the database
        $this->assertDatabaseHas('evaluations', [
            'school_id' => $this->school->school_id,
            'supervisor_id' => $this->supervisor->user_id,
            'comment' => 'Test evaluation comment'
        ]);

        // Verify the school's rating was updated
        $this->assertDatabaseHas('schools', [
            'school_id' => $this->school->school_id,
            'reviews_count' => 1
        ]);
    }

    /** @test */
    public function supervisor_can_view_evaluation_history()
    {
        // First, create an evaluation
        $evaluation = Evaluation::factory()->create([
            'school_id' => $this->school->school_id,
            'supervisor_id' => $this->supervisor->user_id,
        ]);

        foreach ($this->criteria as $criterion) {
            $evaluation->criteria()->create([
                'criterion_id' => $criterion->criterion_id,
                'score' => rand(5, 10)
            ]);
        }

        $response = $this->actingAs($this->supervisor)
            ->getJson("/api/supervisor/evaluations/history/{$this->school->school_id}");

        $response->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'data' => [
                    '*' => [
                        'evaluation_id',
                        'school_id',
                        'supervisor_id',
                        'criteria' => [
                            '*' => ['criterion_id', 'score']
                        ]
                    ]
                ]
            ]);
    }

    /** @test */
    public function cannot_evaluate_unauthorized_school()
    {
        $unauthorizedSchool = School::factory()->create();

        $evaluationData = [
            'school_id' => $unauthorizedSchool->school_id,
            'comment' => 'Unauthorized evaluation',
            'criteria' => [
                ['criterion_id' => $this->criteria[0]->criterion_id, 'score' => 5]
            ]
        ];

        $response = $this->actingAs($this->supervisor)
            ->postJson('/api/supervisor/evaluations/submit', $evaluationData);

        $response->assertStatus(403)
            ->assertJson([
                'success' => false,
                'message' => 'You are not authorized to evaluate this school.'
            ]);
    }

    /** @test */
    public function validation_works_for_evaluation_submission()
    {
        $response = $this->actingAs($this->supervisor)
            ->postJson('/api/supervisor/evaluations/submit', []);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['school_id', 'criteria']);
    }
}
