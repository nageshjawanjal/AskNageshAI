import { useState } from "react";
import "./ExtensionTestLab.css";

function ExtensionTestLab() {
  const [formData, setFormData] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
    email: "",
    phone: "",
    linkedin: "",
    github: "",
    portfolio: "",
    city: "",
    country: "",
    yearsExperience: "",
    currentCompany: "",
    currentRole: "",
    degree: "",
    university: "",
    graduationYear: "",
    workAuthorization: "",
    visaSponsorship: "",
    employmentType: "",
    willingToRelocate: false,
    skills: [],
    availableFrom: "",
    about: "",
    resume: null,
    remoteWork: "",
  });

  const testData = {
    firstName: "Nagesh",
    middleName: "",
    lastName: "Jaunjal",
    email: "ne.jaunjal@gmail.com",
    phone: "+919405191462",
    linkedin: "https://www.linkedin.com/in/nageshjawanjal/",
    github: "https://github.com/nageshjawanjal",
    portfolio: "https://ask-nagesh-ai.vercel.app",
    city: "Pune",
    country: "India",
    yearsExperience: "7",
    currentCompany: "Sutherland Global Services",
    currentRole: "Senior Software Engineer",
    degree: "Bachelor of Engineering",
    university: "",
    graduationYear: "",
    workAuthorization: "Yes",
    visaSponsorship: "Yes",
    employmentType: "Full-time",
    willingToRelocate: true,
    skills: [
      "React",
      "JavaScript",
      "Node.js",
      "GraphQL",
      "Azure",
    ],
    availableFrom: "",
    about:
      "Senior Software Engineer with 7+ years of experience in React and JavaScript development.",
    resume: null,
    remoteWork: "Yes",
  };

  const fillTestData = () => {
    setFormData(testData);
  };

  const getFieldStatus = () => {
    const fields = [
      ["First Name", formData.firstName],
      ["Last Name", formData.lastName],
      ["Email", formData.email],
      ["Phone", formData.phone],
      ["LinkedIn", formData.linkedin],
      ["GitHub", formData.github],
      ["Portfolio", formData.portfolio],
      ["City", formData.city],
      ["Country", formData.country],
      ["Years of Experience", formData.yearsExperience],
      ["Current Company", formData.currentCompany],
      ["Current Role", formData.currentRole],
      ["Employment Type", formData.employmentType],
      ["Degree", formData.degree],
      ["University", formData.university],
      ["Graduation Year", formData.graduationYear],
      ["Work Authorization", formData.workAuthorization],
      ["Visa Sponsorship", formData.visaSponsorship],
      ["Willing to Relocate", formData.willingToRelocate],
      ["Skills", formData.skills.length > 0],
      ["Available From", formData.availableFrom],
      ["About Yourself", formData.about],
      ["Resume", formData.resume],
      ["Remote Work", formData.remoteWork],
    ];

    const filled = fields
      .filter(([, value]) => {
        if (typeof value === "boolean") {
          return value;
        }

        return String(value || "").trim() !== "";
      })
      .map(([label]) => label);

    const remaining = fields
      .filter(([, value]) => {
        if (typeof value === "boolean") {
          return !value;
        }

        return String(value || "").trim() === "";
      })
      .map(([label]) => label);

    return {
      filled,
      remaining,
    };
  };

  const copyFormStatus = async () => {
    const { filled, remaining } =
      getFieldStatus();

    const report = [
      "ASK NAGESH AI - EXTENSION TEST LAB",
      "",
      `FILLED: ${filled.length}`,
      `REMAINING: ${remaining.length}`,
      "",
      "FILLED FIELDS:",
      ...(filled.length
        ? filled.map((item) => `✓ ${item}`)
        : ["None"]),
      "",
      "REMAINING FIELDS:",
      ...(remaining.length
        ? remaining.map((item) => `○ ${item}`)
        : ["None"]),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(report);
      alert("Form status copied to clipboard.");
    } catch {
      console.log(report);
      alert("Clipboard access failed. Status is available in the console.");
    }
  };

  const updateField = (field, value) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const toggleSkill = (skill) => {
    setFormData((previous) => ({
      ...previous,
      skills: previous.skills.includes(skill)
        ? previous.skills.filter(
            (item) => item !== skill
          )
        : [...previous.skills, skill],
    }));
  };

  const resetForm = () => {
    setFormData({
      firstName: "",
      middleName: "",
      lastName: "",
      email: "",
      phone: "",
      linkedin: "",
      github: "",
      portfolio: "",
      city: "",
      country: "",
      yearsExperience: "",
      currentCompany: "",
      currentRole: "",
      degree: "",
      university: "",
      graduationYear: "",
      workAuthorization: "",
      visaSponsorship: "",
      employmentType: "",
      willingToRelocate: false,
      skills: [],
      availableFrom: "",
      about: "",
      resume: null,
      remoteWork: "",
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    console.log(
      "[Extension Test Lab] Submitted data:",
      formData
    );

    alert(
      "Test form submitted successfully. Check the browser console."
    );
  };

  return (
    <div className="extension-test-page">
      <div className="extension-test-header">
        <div>
          <span className="extension-test-badge">
            EXTENSION TEST LAB
          </span>

          <h1>Software Engineer Application</h1>

          <p>
            Local test environment for Ask Nagesh AI
            job-application autofill.
          </p>
        </div>

        <div className="extension-test-actions">
          <button
            type="button"
            className="secondary-test-button"
            onClick={fillTestData}
          >
            Fill Test Data
          </button>

          <button
            type="button"
            className="secondary-test-button"
            onClick={copyFormStatus}
          >
            Copy Status
          </button>

          <button
            type="button"
            className="extension-reset-button"
            onClick={resetForm}
          >
            Reset Form
          </button>
        </div>
      </div>

      <form
        className="job-application-form"
        onSubmit={handleSubmit}
      >
        {/* PERSONAL INFORMATION */}
        <section className="test-form-section">
          <div className="section-heading">
            <span>01</span>

            <div>
              <h2>Personal Information</h2>
              <p>
                Basic applicant information.
              </p>
            </div>
          </div>

          <div className="test-form-grid">
            <div className="test-field">
              <label htmlFor="first-name">
                First Name *
              </label>

              <input
                id="first-name"
                name="firstName"
                type="text"
                value={formData.firstName}
                onChange={(event) =>
                  updateField(
                    "firstName",
                    event.target.value
                  )
                }
                required
              />
            </div>

            <div className="test-field">
              <label htmlFor="middle-name">
                Middle Name
              </label>

              <input
                id="middle-name"
                name="middleName"
                type="text"
                value={formData.middleName}
                onChange={(event) =>
                  updateField(
                    "middleName",
                    event.target.value
                  )
                }
              />
            </div>

            <div className="test-field">
              <label htmlFor="last-name">
                Last Name *
              </label>

              <input
                id="last-name"
                name="lastName"
                type="text"
                value={formData.lastName}
                onChange={(event) =>
                  updateField(
                    "lastName",
                    event.target.value
                  )
                }
                required
              />
            </div>

            <div className="test-field">
              <label htmlFor="email">
                Email *
              </label>

              <input
                id="email"
                name="email"
                type="email"
                placeholder="name@example.com"
                value={formData.email}
                onChange={(event) =>
                  updateField(
                    "email",
                    event.target.value
                  )
                }
                required
              />
            </div>

            <div className="test-field">
              <label htmlFor="phone">
                Phone *
              </label>

              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={(event) =>
                  updateField(
                    "phone",
                    event.target.value
                  )
                }
                required
              />
            </div>

            <div className="test-field">
              <label htmlFor="city">
                City
              </label>

              <input
                id="city"
                name="city"
                type="text"
                value={formData.city}
                onChange={(event) =>
                  updateField(
                    "city",
                    event.target.value
                  )
                }
              />
            </div>

            <div className="test-field">
              <label htmlFor="country">
                Country
              </label>

              <select
                id="country"
                name="country"
                value={formData.country}
                onChange={(event) =>
                  updateField(
                    "country",
                    event.target.value
                  )
                }
              >
                <option value="">
                  Select country
                </option>
                <option value="India">
                  India
                </option>
                <option value="Germany">
                  Germany
                </option>
                <option value="Netherlands">
                  Netherlands
                </option>
                <option value="Ireland">
                  Ireland
                </option>
                <option value="United Kingdom">
                  United Kingdom
                </option>
              </select>
            </div>
          </div>
        </section>

        {/* PROFESSIONAL INFORMATION */}
        <section className="test-form-section">
          <div className="section-heading">
            <span>02</span>

            <div>
              <h2>Professional Information</h2>
              <p>
                Experience and current employment.
              </p>
            </div>
          </div>

          <div className="test-form-grid">
            <div className="test-field">
              <label htmlFor="years-experience">
                Years of Experience *
              </label>

              <input
                id="years-experience"
                name="yearsExperience"
                type="number"
                min="0"
                max="50"
                value={formData.yearsExperience}
                onChange={(event) =>
                  updateField(
                    "yearsExperience",
                    event.target.value
                  )
                }
                required
              />
            </div>

            <div className="test-field">
              <label htmlFor="current-company">
                Current Company
              </label>

              <input
                id="current-company"
                name="currentCompany"
                type="text"
                value={formData.currentCompany}
                onChange={(event) =>
                  updateField(
                    "currentCompany",
                    event.target.value
                  )
                }
              />
            </div>

            <div className="test-field">
              <label htmlFor="current-role">
                Current Role
              </label>

              <input
                id="current-role"
                name="currentRole"
                type="text"
                value={formData.currentRole}
                onChange={(event) =>
                  updateField(
                    "currentRole",
                    event.target.value
                  )
                }
              />
            </div>

            <div className="test-field">
              <label htmlFor="employment-type">
                Employment Type
              </label>

              <select
                id="employment-type"
                name="employmentType"
                value={formData.employmentType}
                onChange={(event) =>
                  updateField(
                    "employmentType",
                    event.target.value
                  )
                }
              >
                <option value="">
                  Select type
                </option>
                <option value="Full-time">
                  Full-time
                </option>
                <option value="Part-time">
                  Part-time
                </option>
                <option value="Contract">
                  Contract
                </option>
                <option value="Freelance">
                  Freelance
                </option>
              </select>
            </div>
          </div>
        </section>

        {/* SOCIAL / LINKS */}
        <section className="test-form-section">
          <div className="section-heading">
            <span>03</span>

            <div>
              <h2>Professional Links</h2>
              <p>
                Online professional profiles.
              </p>
            </div>
          </div>

          <div className="test-form-grid">
            <div className="test-field test-field-full">
              <label htmlFor="linkedin">
                LinkedIn
              </label>

              <input
                id="linkedin"
                name="linkedin"
                type="url"
                placeholder="https://linkedin.com/in/..."
                value={formData.linkedin}
                onChange={(event) =>
                  updateField(
                    "linkedin",
                    event.target.value
                  )
                }
              />
            </div>

            <div className="test-field">
              <label htmlFor="github">
                GitHub
              </label>

              <input
                id="github"
                name="github"
                type="url"
                value={formData.github}
                onChange={(event) =>
                  updateField(
                    "github",
                    event.target.value
                  )
                }
              />
            </div>

            <div className="test-field">
              <label htmlFor="portfolio">
                Portfolio
              </label>

              <input
                id="portfolio"
                name="portfolio"
                type="url"
                value={formData.portfolio}
                onChange={(event) =>
                  updateField(
                    "portfolio",
                    event.target.value
                  )
                }
              />
            </div>
          </div>
        </section>

        {/* EDUCATION */}
        <section className="test-form-section">
          <div className="section-heading">
            <span>04</span>

            <div>
              <h2>Education</h2>
              <p>
                Academic background.
              </p>
            </div>
          </div>

          <div className="test-form-grid">
            <div className="test-field">
              <label htmlFor="degree">
                Degree
              </label>

              <select
                id="degree"
                name="degree"
                value={formData.degree}
                onChange={(event) =>
                  updateField(
                    "degree",
                    event.target.value
                  )
                }
              >
                <option value="">
                  Select degree
                </option>
                <option value="Bachelor of Engineering">
                  Bachelor of Engineering
                </option>
                <option value="Bachelor of Technology">
                  Bachelor of Technology
                </option>
                <option value="Master of Computer Applications">
                  Master of Computer Applications
                </option>
                <option value="Master of Technology">
                  Master of Technology
                </option>
              </select>
            </div>

            <div className="test-field">
              <label htmlFor="university">
                University
              </label>

              <input
                id="university"
                name="university"
                type="text"
                value={formData.university}
                onChange={(event) =>
                  updateField(
                    "university",
                    event.target.value
                  )
                }
              />
            </div>

            <div className="test-field">
              <label htmlFor="graduation-year">
                Graduation Year
              </label>

              <input
                id="graduation-year"
                name="graduationYear"
                type="text"
                inputMode="numeric"
                maxLength="4"
                placeholder="2018"
                value={formData.graduationYear}
                onChange={(event) =>
                  updateField(
                    "graduationYear",
                    event.target.value
                  )
                }
              />
            </div>
          </div>
        </section>

        {/* SKILLS */}
        <section className="test-form-section">
          <div className="section-heading">
            <span>05</span>

            <div>
              <h2>Skills</h2>
              <p>
                Multiple checkbox test.
              </p>
            </div>
          </div>

          <div className="checkbox-grid">
            {[
              "React",
              "JavaScript",
              "TypeScript",
              "Node.js",
              "GraphQL",
              "AWS",
              "Azure",
              "Docker",
            ].map((skill) => (
              <label
                className="checkbox-option"
                key={skill}
              >
                <input
                  type="checkbox"
                  name="skills"
                  value={skill}
                  checked={formData.skills.includes(
                    skill
                  )}
                  onChange={() =>
                    toggleSkill(skill)
                  }
                />

                <span>{skill}</span>
              </label>
            ))}
          </div>
        </section>

        {/* ELIGIBILITY */}
        <section className="test-form-section">
          <div className="section-heading">
            <span>06</span>

            <div>
              <h2>Eligibility</h2>
              <p>
                Radio and checkbox test cases.
              </p>
            </div>
          </div>

          <div className="test-radio-section">
            <fieldset>
              <legend>
                Are you legally authorized to work
                in the country of employment? *
              </legend>

              <label className="radio-option">
                <input
                  type="radio"
                  name="workAuthorization"
                  value="Yes"
                  checked={
                    formData.workAuthorization ===
                    "Yes"
                  }
                  onChange={(event) =>
                    updateField(
                      "workAuthorization",
                      event.target.value
                    )
                  }
                  required
                />

                <span>Yes</span>
              </label>

              <label className="radio-option">
                <input
                  type="radio"
                  name="workAuthorization"
                  value="No"
                  checked={
                    formData.workAuthorization ===
                    "No"
                  }
                  onChange={(event) =>
                    updateField(
                      "workAuthorization",
                      event.target.value
                    )
                  }
                />

                <span>No</span>
              </label>
            </fieldset>

            <fieldset>
              <legend>
                Will you require visa sponsorship?
              </legend>

              <label className="radio-option">
                <input
                  type="radio"
                  name="visaSponsorship"
                  value="Yes"
                  checked={
                    formData.visaSponsorship ===
                    "Yes"
                  }
                  onChange={(event) =>
                    updateField(
                      "visaSponsorship",
                      event.target.value
                    )
                  }
                />

                <span>Yes</span>
              </label>

              <label className="radio-option">
                <input
                  type="radio"
                  name="visaSponsorship"
                  value="No"
                  checked={
                    formData.visaSponsorship ===
                    "No"
                  }
                  onChange={(event) =>
                    updateField(
                      "visaSponsorship",
                      event.target.value
                    )
                  }
                />

                <span>No</span>
              </label>
            </fieldset>

            <label className="checkbox-option relocation-option">
              <input
                type="checkbox"
                name="willingToRelocate"
                checked={
                  formData.willingToRelocate
                }
                onChange={(event) =>
                  updateField(
                    "willingToRelocate",
                    event.target.checked
                  )
                }
              />

              <span>
                I am willing to relocate for this
                position.
              </span>
            </label>
          </div>
        </section>

        {/* DROPDOWN TESTS */}
        <section className="test-form-section">
          <div className="section-heading">
            <span>07</span>

            <div>
              <h2>Yes / No Dropdown Tests</h2>
              <p>
                Native select controls for extension testing.
              </p>
            </div>
          </div>

          <div className="test-form-grid">
            <div className="test-field">
              <label htmlFor="remote-work">
                Are you comfortable working remotely?
              </label>

              <select
                id="remote-work"
                name="remoteWork"
                value={formData.remoteWork}
                onChange={(event) =>
                  updateField(
                    "remoteWork",
                    event.target.value
                  )
                }
              >
                <option value="">
                  Select an option
                </option>
                <option value="Yes">
                  Yes
                </option>
                <option value="No">
                  No
                </option>
              </select>
            </div>

            <div className="test-field">
              <label htmlFor="sponsorship-dropdown">
                Do you need visa sponsorship?
              </label>

              <select
                id="sponsorship-dropdown"
                name="sponsorshipDropdown"
              >
                <option value="">
                  Select an option
                </option>
                <option value="Yes">
                  Yes
                </option>
                <option value="No">
                  No
                </option>
              </select>
            </div>
          </div>
        </section>

        {/* AVAILABILITY */}
        <section className="test-form-section">
          <div className="section-heading">
            <span>07</span>

            <div>
              <h2>Availability</h2>
              <p>
                Date and textarea test.
              </p>
            </div>
          </div>

          <div className="test-form-grid">
            <div className="test-field">
              <label htmlFor="available-from">
                Available From
              </label>

              <input
                id="available-from"
                name="availableFrom"
                type="date"
                value={formData.availableFrom}
                onChange={(event) =>
                  updateField(
                    "availableFrom",
                    event.target.value
                  )
                }
              />
            </div>

            <div className="test-field test-field-full">
              <label htmlFor="about">
                Briefly tell us about yourself
              </label>

              <textarea
                id="about"
                name="about"
                rows="5"
                placeholder="Tell us about your experience..."
                value={formData.about}
                onChange={(event) =>
                  updateField(
                    "about",
                    event.target.value
                  )
                }
              />
            </div>
          </div>
        </section>

        {/* FILE */}
        <section className="test-form-section">
          <div className="section-heading">
            <span>08</span>

            <div>
              <h2>Documents</h2>
              <p>
                File upload test.
              </p>
            </div>
          </div>

          <div className="test-field">
            <label htmlFor="resume">
              Upload Resume
            </label>

            <input
              id="resume"
              name="resume"
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(event) =>
                updateField(
                  "resume",
                  event.target.files?.[0] ||
                    null
                )
              }
            />
          </div>
        </section>

        {/* SPECIAL FIELDS */}
        <section className="test-form-section">
          <div className="section-heading">
            <span>09</span>

            <div>
              <h2>Special Field Tests</h2>
              <p>
                Read-only and disabled controls.
              </p>
            </div>
          </div>

          <div className="test-form-grid">
            <div className="test-field">
              <label htmlFor="application-id">
                Application ID
              </label>

              <input
                id="application-id"
                name="applicationId"
                type="text"
                value="ASK-NAGESH-TEST-001"
                readOnly
              />
            </div>

            <div className="test-field">
              <label htmlFor="internal-field">
                Internal Recruiter Field
              </label>

              <input
                id="internal-field"
                name="internalField"
                type="text"
                disabled
                placeholder="Not available"
              />
            </div>
          </div>
        </section>

        <div className="test-form-actions">
          <button
            type="button"
            className="secondary-test-button"
            onClick={resetForm}
          >
            Clear Form
          </button>

          <button
            type="submit"
            className="primary-test-button"
          >
            Submit Test Application
          </button>
        </div>
      </form>
    </div>
  );
}

export default ExtensionTestLab;
