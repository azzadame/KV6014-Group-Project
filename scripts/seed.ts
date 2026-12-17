import { createClient } from "@supabase/supabase-js"
import { loadEnv } from "vite"
import { Database } from "../src/lib/database.types"

const env = loadEnv("development", process.cwd(), "")
const supabaseUrl = env.VITE_SUPABASE_URL
const serviceRoleKey = env.VITE_SUPABASE_SERVICE_ROLE_KEY

export const supabase = createClient<Database>(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

async function createUser(email: string, firstName: string, lastName: string) {
  const { data, error } = await supabase.auth.admin.createUser({
    email: email,
    password: "Password123!",
    email_confirm: true,
    user_metadata: {
      first_name: firstName,
      last_name: lastName,
    },
  })
  if (error) throw error

  console.info(`Created user with ID: ${data.user.id}`)
  return data.user.id
}

async function createResearcherUser(id: string) {
  const { error: researcherError } = await supabase.from("researchers").insert({
    profile_id: id,
    job_title: "Test Research Job Title",
    department: "Test Department",
    orcid: "0000-0000-0000-0000",
    bio: "Test Researcher Bio"
  })
  if (researcherError) throw researcherError

  console.info(`Created researcher profile for ID: ${id}`)
}

async function createVolunteerUser(id: string) {
  const { error: volunteerError } = await supabase.from("volunteers").insert({
    profile_id: id,
    phone_number: "+44 7000 000000",
    date_of_birth: "2000-01-01",
  })
  if (volunteerError) throw volunteerError

  console.info(`Created volunteer profile for ID: ${id}`)
}

async function createInstitution(institutionAdminId: string) {
  const { data, error: institutionError } = await supabase.from("institutions").insert({
    name: "Test University",
    slug: "test-university",
    website_url: "https://university.ac.uk",
    email_domain: "university.ac.uk",
    verified_at: new Date().toISOString(),
  }).select().single()
  if (institutionError) throw institutionError

  console.info(`Created institution with ID: ${data.id}`)

  // Make the researcher user an admin of the institution
  const { error: adminError } = await supabase.from("institution_members").insert({
    institution_id: data.id,
    researcher_id: institutionAdminId,
    role: "admin",
    status: "active"
  })
  if (adminError) throw adminError

  console.info(`Assigned researcher with ID: ${institutionAdminId} as admin of institution ID: ${data.id}`)

  return data.id
}

async function createOpportunity(researcherId: string, institutionId: string, location_type: "in_person" | "remote" | "hybrid") {
  const now = Date.now()
  const dayMs = 24 * 60 * 60 * 1000

  console.info(`Creating opportunity with location type: ${location_type}`)

  const { data, error: opportunityError } = await supabase
    .from("opportunities")
    .insert({
      institution_id: institutionId,
      created_by: researcherId,
      title: "Test Opportunity",
      summary:
        "A short summary of the opportunity for volunteers to read.",
      description:
        "A detailed description of the opportunity, including what volunteers will do, what they will learn, and any other relevant information.",
      status: "open",
      location_type: location_type,
      location: location_type != "remote" ? "123 Test Street, Test City, Test Country" : null,
      duration: "2 weeks",
      compensation_amount: 50.0,
      compensation_currency: "GBP",
      compensation_details:
        "Voucher upon completion.",
      minimum_age: 18,
      maximum_age: 65,
      eligibility_criteria:
        "A brief description of the eligibility criteria for volunteers to participate in the opportunity.",
      application_deadline: new Date(now + 14 * dayMs).toISOString(),
      start_date: new Date(now + 21 * dayMs).toISOString(),
      end_date: new Date(now + 35 * dayMs).toISOString(),
    }).select().single()
  if (opportunityError) throw opportunityError

  console.info(`Created opportunity with ID: ${data.id}`)

  const { error: screeningError } = await supabase
    .from("screening_questions")
    .insert([
      {
        opportunity_id: data.id,
        position: 0,
        prompt: "Test multiple choice question",
        type: "multi_choice",
        options: ["Option 1", "Option 2", "Option 3"],
      },
      {
        opportunity_id: data.id,
        position: 1,
        prompt: "Test text question",
        type: "long_text",
        options: [],
      },
      {
        opportunity_id: data.id,
        position: 2,
        prompt: "Test yes/no question",
        type: "yes_no",
        options: [],
      }
    ])
  if (screeningError) throw screeningError

  console.info(`Created screening questions for opportunity ID: ${data.id}`)

  return data.id
}

async function seed() {
  console.info("Seeding...")

  const researcherUserId = await createUser("researcher@university.ac.uk", "Test", "Researcher")
  await createResearcherUser(researcherUserId)

  const volunteerUserId = await createUser("volunteer@mail.com", "Test", "Volunteer")
  await createVolunteerUser(volunteerUserId)

  const institutionId = await createInstitution(researcherUserId)

  await createOpportunity(researcherUserId, institutionId, "in_person")
  await createOpportunity(researcherUserId, institutionId, "remote")
  await createOpportunity(researcherUserId, institutionId, "hybrid")

  console.info("Seeding completed.")
}

seed().catch((error) => {
  console.error("Error seeding:", error)
})