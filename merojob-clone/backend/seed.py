import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from app.models.job import Job
from app.models.user import User
from app.models.employer import Employer
from app.utils.auth import hash_password
from datetime import datetime

async def seed():
    client = AsyncIOMotorClient("mongodb://localhost:27017")
    db = client["jagirkhoj"]

    await init_beanie(database=db, document_models=[
        User, Employer, Job
    ])

    # Clear existing data
    await Job.delete_all()
    await Employer.delete_all()
    await User.delete_all()
    print("🗑️ Cleared existing data")

    # Create sample employers
    employers = [
        Employer(
            company_name="WorldLink Communications",
            email="worldlink@test.com",
            password=hash_password("test1234"),
            phone="9801000001",
            industry="IT & Technology",
            location="Kathmandu",
            description="Nepal's leading internet service provider",
            website="https://worldlink.com.np"
        ),
        Employer(
            company_name="Himalayan Java Coffee",
            email="himalayanjava@test.com",
            password=hash_password("test1234"),
            phone="9801000002",
            industry="Hospitality",
            location="Kathmandu",
            description="Premium coffee chain across Nepal",
        ),
        Employer(
            company_name="Global School of Science",
            email="globalschool@test.com",
            password=hash_password("test1234"),
            phone="9801000003",
            industry="Education",
            location="Kathmandu",
            description="Leading educational institution in Nepal",
        ),
        Employer(
            company_name="Ace Group Nepal",
            email="acegroup@test.com",
            password=hash_password("test1234"),
            phone="9801000004",
            industry="Finance",
            location="Kathmandu",
            description="Diversified business conglomerate",
        ),
        Employer(
            company_name="LogPoint Nepal",
            email="logpoint@test.com",
            password=hash_password("test1234"),
            phone="9801000005",
            industry="IT & Technology",
            location="Kathmandu",
            description="Cybersecurity solutions provider",
        ),
    ]

    for emp in employers:
        await emp.insert()
    print(f"✅ Created {len(employers)} employers")

    # Create sample jobs
    jobs = [
        Job(
            title="Frontend Developer",
            employer_id=str(employers[0].id),
            company_name="WorldLink Communications",
            location="Kathmandu",
            job_type="Full-time",
            category="IT & Technology",
            skills=["React", "TypeScript", "Next.js", "CSS"],
            salary_min=50000,
            salary_max=80000,
            description="""We are looking for a skilled Frontend Developer to join our growing team.

Responsibilities:
- Build and maintain responsive web applications
- Collaborate with designers and backend developers
- Write clean, maintainable code
- Participate in code reviews

Requirements:
- 2+ years of experience with React
- Strong knowledge of TypeScript
- Experience with Next.js is a plus
- Good communication skills

Benefits:
- Competitive salary
- Health insurance
- Annual bonus
- Remote work options""",
            deadline=datetime(2026, 8, 30),
            is_active=True,
            views=120
        ),
        Job(
            title="Backend Developer",
            employer_id=str(employers[4].id),
            company_name="LogPoint Nepal",
            location="Kathmandu",
            job_type="Full-time",
            category="IT & Technology",
            skills=["Python", "FastAPI", "MongoDB", "Docker"],
            salary_min=60000,
            salary_max=100000,
            description="""Join our cybersecurity team as a Backend Developer.

Responsibilities:
- Design and build scalable APIs
- Work with MongoDB and PostgreSQL databases
- Implement security best practices
- Deploy applications using Docker

Requirements:
- 3+ years Python experience
- Experience with FastAPI or Django
- Knowledge of database design
- Understanding of cybersecurity concepts""",
            deadline=datetime(2026, 9, 1),
            is_active=True,
            views=85
        ),
        Job(
            title="Marketing Manager",
            employer_id=str(employers[1].id),
            company_name="Himalayan Java Coffee",
            location="Lalitpur",
            job_type="Full-time",
            category="Marketing",
            skills=["Digital Marketing", "SEO", "Social Media", "Content"],
            salary_min=40000,
            salary_max=60000,
            description="""Lead our marketing efforts across Nepal.

Responsibilities:
- Develop and execute marketing campaigns
- Manage social media channels
- Analyze marketing metrics
- Coordinate with creative team

Requirements:
- 3+ years marketing experience
- Strong digital marketing skills
- Experience with social media management
- Excellent communication skills""",
            deadline=datetime(2026, 8, 15),
            is_active=True,
            views=95
        ),
        Job(
            title="English Teacher",
            employer_id=str(employers[2].id),
            company_name="Global School of Science",
            location="Bhaktapur",
            job_type="Full-time",
            category="Education",
            skills=["English", "Teaching", "Curriculum Planning", "Communication"],
            salary_min=25000,
            salary_max=35000,
            description="""Join our academic team as an English Teacher.

Responsibilities:
- Teach English to grades 6-10
- Prepare lesson plans and materials
- Conduct assessments and evaluations
- Participate in school activities

Requirements:
- Bachelor's degree in English or Education
- Teaching experience preferred
- Strong communication skills
- Passionate about education""",
            deadline=datetime(2026, 8, 10),
            is_active=True,
            views=67
        ),
        Job(
            title="Accountant",
            employer_id=str(employers[3].id),
            company_name="Ace Group Nepal",
            location="Kathmandu",
            job_type="Full-time",
            category="Finance",
            skills=["Accounting", "Tally", "Excel", "Tax Filing"],
            salary_min=30000,
            salary_max=45000,
            description="""We need an experienced Accountant to join our finance team.

Responsibilities:
- Maintain financial records
- Prepare financial statements
- Handle tax filing and compliance
- Process payroll

Requirements:
- Bachelor's degree in Accounting or Finance
- Proficiency in Tally and Excel
- Knowledge of Nepal tax laws
- 2+ years experience""",
            deadline=datetime(2026, 8, 20),
            is_active=True,
            views=78
        ),
        Job(
            title="HR Manager",
            employer_id=str(employers[0].id),
            company_name="WorldLink Communications",
            location="Kathmandu",
            job_type="Full-time",
            category="HR",
            skills=["Recruitment", "Payroll", "HR Policies", "Employee Relations"],
            salary_min=45000,
            salary_max=65000,
            description="""Lead our Human Resources department.

Responsibilities:
- Manage recruitment and onboarding
- Handle employee relations
- Develop HR policies
- Process payroll and benefits

Requirements:
- Bachelor's degree in HR or Business
- 4+ years HR experience
- Strong interpersonal skills
- Knowledge of Nepal labor laws""",
            deadline=datetime(2026, 8, 25),
            is_active=True,
            views=110
        ),
        Job(
            title="Graphic Designer",
            employer_id=str(employers[1].id),
            company_name="Himalayan Java Coffee",
            location="Kathmandu",
            job_type="Full-time",
            category="Design",
            skills=["Photoshop", "Illustrator", "Figma", "Branding"],
            salary_min=25000,
            salary_max=40000,
            description="""Create stunning visuals for our brand.

Responsibilities:
- Design marketing materials
- Create social media graphics
- Develop brand identity assets
- Work with marketing team

Requirements:
- Bachelor's degree in Design or related field
- Proficiency in Adobe Creative Suite
- Strong portfolio
- Creative mindset""",
            deadline=datetime(2026, 8, 18),
            is_active=True,
            views=55
        ),
        Job(
            title="Software Engineer",
            employer_id=str(employers[4].id),
            company_name="LogPoint Nepal",
            location="Kathmandu",
            job_type="Full-time",
            category="IT & Technology",
            skills=["Java", "Spring Boot", "Microservices", "AWS"],
            salary_min=70000,
            salary_max=120000,
            description="""Build enterprise security software solutions.

Responsibilities:
- Design and implement microservices
- Work with cloud infrastructure
- Collaborate with international team
- Write unit and integration tests

Requirements:
- 4+ years Java experience
- Experience with Spring Boot
- Knowledge of microservices architecture
- AWS or Azure experience preferred""",
            deadline=datetime(2026, 9, 15),
            is_active=True,
            views=145
        ),
    ]

    for job in jobs:
        await job.insert()
    print(f"✅ Created {len(jobs)} jobs")

    # Create sample job seekers
    users = [
        User(
            full_name="Bishwash Lamichhane",
            email="bishwash@test.com",
            password=hash_password("test1234"),
            phone="9800000001",
            skills=["Python", "FastAPI", "MongoDB", "React"],
            experience_years=2,
            education="BIT - Tribhuvan University"
        ),
        User(
            full_name="Sita Sharma",
            email="sita@test.com",
            password=hash_password("test1234"),
            phone="9800000002",
            skills=["Teaching", "English", "Curriculum Planning"],
            experience_years=3,
            education="B.Ed - Kathmandu University"
        ),
    ]

    for user in users:
        await user.insert()
    print(f"✅ Created {len(users)} job seekers")

    print("\n🎉 Database seeded successfully!")
    print("\n📋 Test Accounts:")
    print("Job Seeker → bishwash@test.com / test1234")
    print("Employer   → worldlink@test.com / test1234")
    print("Employer   → logpoint@test.com / test1234")

asyncio.run(seed())