/* District AI Guidelines Starter Kit - AI Use-Case Triage Helper
 * Lightweight, zero-dependency, WCAG 2.1 AA interactive guidance engine.
 * District-neutral and vendor-neutral.
 */
(function () {
  "use strict";

  var ROLES = {
    teacher: {
      label: "Teacher",
      shortLabel: "Teacher",
      summary: "Classroom educator responsible for instruction, feedback, and student support"
    },
    staff: {
      label: "Staff",
      shortLabel: "Staff",
      summary: "Paraprofessional, counselor, specialist, coach, or school/district support staff"
    },
    administrator: {
      label: "Administrator",
      shortLabel: "Administrator",
      summary: "Principal, assistant principal, director, or district leader"
    },
    student: {
      label: "Student",
      shortLabel: "Student",
      summary: "K-12 learner following teacher assignment rules and grade-band expectations"
    }
  };

  var TASKS = {
    "lesson-planning": {
      label: "Lesson planning",
      domain: "Domain 1: Generative AI"
    },
    "feedback-grading": {
      label: "Feedback & grading",
      domain: "Domain 5: Assessment Integrity"
    },
    "iep-504-drafting": {
      label: "IEP/504 drafting",
      domain: "Domain 3: Data Privacy & Legal Compliance"
    },
    "family-communication": {
      label: "Family communication",
      domain: "Domain 4: Digital Citizenship & Transparency"
    },
    "student-brainstorming": {
      label: "Student brainstorming",
      domain: "Domain 1: Generative AI & Domain 5: Assessment Integrity"
    },
    research: {
      label: "Research",
      domain: "Domain 4: Digital Citizenship & Information Literacy"
    },
    writing: {
      label: "Writing",
      domain: "Domain 5: Assessment Integrity"
    }
  };

  var SENSITIVITIES = {
    none: {
      label: "No student data",
      shortLabel: "No student data"
    },
    "de-identified": {
      label: "De-identified",
      shortLabel: "De-identified data"
    },
    pii: {
      label: "Student PII or sensitive records",
      shortLabel: "Student PII / sensitive records"
    }
  };

  var TIER_META = {
    green: {
      code: "GREEN",
      badge: "Green: Approved",
      shortBadge: "Approved",
      announcement: "Green - Approved",
      cssClass: "triage-status--green",
      iconSvg:
        '<svg class="triage-status-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="10"></circle>' +
        '<polyline points="8.5 12.5 11 15 16 9.5"></polyline>' +
        "</svg>"
    },
    yellow: {
      code: "YELLOW",
      badge: "Yellow: Approved with Human Review & Disclosure",
      shortBadge: "Approved with Human Review & Disclosure",
      announcement: "Yellow - Approved with Human Review and Disclosure",
      cssClass: "triage-status--yellow",
      iconSvg:
        '<svg class="triage-status-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>' +
        '<line x1="12" y1="9" x2="12" y2="13"></line>' +
        '<line x1="12" y1="17" x2="12.01" y2="17"></line>' +
        "</svg>"
    },
    red: {
      code: "RED",
      badge: "Red: Prohibited - Never enter student PII or protected records into unapproved tools",
      shortBadge: "Prohibited",
      announcement: "Red - Prohibited. Never enter student PII or protected records into unapproved tools",
      cssClass: "triage-status--red",
      iconSvg:
        '<svg class="triage-status-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="10"></circle>' +
        '<line x1="5.5" y1="5.5" x2="18.5" y2="18.5"></line>' +
        "</svg>"
    }
  };

  var PRESETS = {
    "teacher-lesson": {
      role: "teacher",
      task: "lesson-planning",
      sensitivity: "none",
      label: "Teacher: Leveled lesson warm-ups (Green)"
    },
    "teacher-feedback": {
      role: "teacher",
      task: "feedback-grading",
      sensitivity: "de-identified",
      label: "Teacher: De-identified essay feedback (Yellow)"
    },
    "staff-iep-pii": {
      role: "staff",
      task: "iep-504-drafting",
      sensitivity: "pii",
      label: "Staff: IEP drafting with student records (Red)"
    },
    "student-writing": {
      role: "student",
      task: "writing",
      sensitivity: "none",
      label: "Student: Essay editing feedback (Yellow)"
    }
  };

  function getRelatedLinks(role, task, tier) {
    var links = [];
    if (role === "student") {
      links.push({ href: "student-guidelines.html", label: "Student Guidelines" });
      links.push({ href: "quick-reference-students.html", label: "Student Quick Reference" });
      links.push({ href: "scope-and-sequence.html", label: "K-12 Scope and Sequence" });
    } else {
      links.push({ href: "staff-guidelines.html", label: "Staff Guidelines" });
      links.push({ href: "quick-reference-staff.html", label: "Staff Quick Reference" });
      if (role === "teacher") {
        links.push({ href: "teacher-classroom-checklist.html", label: "Teacher Classroom Checklist" });
      }
      if (role === "administrator") {
        links.push({ href: "policy-adoption-template.html", label: "Policy Adoption Template" });
      }
    }
    if (task === "family-communication") {
      links.push({ href: "family-faq.html", label: "Family FAQ" });
    }
    if (tier === "red") {
      links.push({ href: "problem-of-practice/explore-solutions.html", label: "Vendor Privacy & Due Diligence" });
    }
    links.push({ href: "sources.html", label: "Research Basis & Sources" });
    return links;
  }

  function evaluateScenario(role, task, sensitivity) {
    /* 1. Hard stop: Any Student PII or sensitive records is always Red */
    if (sensitivity === "pii") {
      return buildPiiRedGuidance(role, task);
    }

    /* 2. Student-specific hard stop: IEP/504 drafting is a regulated educator/team duty */
    if (role === "student" && task === "iep-504-drafting") {
      return {
        tier: "red",
        headline: "IEP and 504 plan drafting is a regulated school team responsibility, not a student AI task.",
        permissionLabel: "Not permitted for students (IDEA / Section 504)",
        rationale:
          "Individualized Education Programs (IEPs) and Section 504 plans are legally binding education records governed by IDEA, Section 504, and FERPA. Students should never enter disability, health, or accommodation details into AI tools or draft official plans with AI. Students are encouraged to share their learning needs directly with their case manager, counselor, family, or IEP team.",
        guardrails: [
          "Do not enter disability details, medical notes, evaluation scores, or accommodation records into any AI chatbot.",
          "Talk directly with your teacher, school counselor, case manager, or parent/guardian when you want to suggest accommodations or goals.",
          "Remember that AI chatbots are software, not counselors, doctors, or special education specialists."
        ],
        hitlChecks: [
          "Stop and close the AI prompt without entering any personal or accommodation details.",
          "Write down questions or support ideas in your own words to bring to your IEP/504 team or trusted adult.",
          "Ask a teacher or school counselor if you need approved assistive technology listed in your learning plan."
        ],
        disclosureHeading: "Safe alternative note (for asking a trusted adult)",
        disclosureHint: "Use this message to start a conversation with your teacher, case manager, or counselor instead of using AI.",
        disclosureText:
          "Hi [Teacher / Case Manager Name], I would like to talk about supports and accommodations that help me learn best in class. Could we set aside a few minutes to review my learning goals together?",
        relatedLinks: getRelatedLinks(role, task, "red")
      };
    }

    /* 3. Student role (none or de-identified) */
    if (role === "student") {
      return buildStudentGuidance(task, sensitivity);
    }

    /* 4. Educator / Staff / Administrator roles (none or de-identified) */
    return buildStaffGuidance(role, task, sensitivity);
  }

  function buildPiiRedGuidance(role, task) {
    var isIep = task === "iep-504-drafting";
    var isStudent = role === "student";
    var isFeedback = task === "feedback-grading";
    var isFamily = task === "family-communication";

    var headline =
      "Stop: Do not enter student PII, grades, or confidential records into unapproved AI tools.";
    var rationale =
      "Under FERPA, COPPA, and District Domain 3 (Data Privacy and Security), personally identifiable information (names, student IDs, birthdates, addresses, grades, attendance, health or discipline notes, and identifiable photos or audio) must never be entered into unapproved or public AI tools. Data pasted into consumer tools may be stored, shared, or used for model training outside district control.";

    if (isIep) {
      headline =
        "Stop: Never enter IEP, Section 504, evaluation, or disability records into unapproved AI tools.";
      rationale =
        "IEP and 504 documents contain highly protected education and disability records governed by FERPA, IDEA, and Section 504. Entering student profiles, present levels, medical notes, or behavioral data into unapproved AI tools risks an unlawful data disclosure and undermines individualized, legally required multidisciplinary team decisions.";
    } else if (isStudent) {
      headline =
        "Stop: Never share your personal information or private details about classmates in an AI tool.";
      rationale =
        "Once private information (your full name, student ID, home address, birthday, phone number, passwords, grades, or private facts about classmates or family) is typed into an AI prompt, you may not be able to get it back. School privacy rules and federal laws (FERPA and COPPA) protect student personal information.";
    } else if (isFeedback) {
      headline =
        "Stop: Never upload identifiable student work, rosters, or gradebooks into unapproved AI tools.";
      rationale =
        "Student essays with names, IDs, or unique personal reflections, as well as gradebook exports, are FERPA-protected education records. In addition, District Domain 5 (Assessment Integrity) requires educators to remain directly responsible for evaluating student work and assigning grades rather than delegating grading to automated tools.";
    } else if (isFamily) {
      headline =
        "Stop: Never paste student names, behavior incidents, or family contact details into unapproved AI tools.";
      rationale =
        "Family messages referencing specific student names, grades, attendance, accommodations, or behavioral events contain FERPA-protected information. Entering those details into unapproved drafting or translation tools exposes confidential student records and risks inaccurate or insensitive communication.";
    }

    var guardrails = [];
    if (isStudent) {
      guardrails.push(
        "Remove all personal identifiers (full name, school name, student ID, address, birthday, photos, and classmate details) before using any teacher-approved AI tool."
      );
      guardrails.push(
        "Use only district-approved tools explicitly allowed by your teacher for the assignment."
      );
      guardrails.push(
        "If you already typed private information into an unapproved tool by accident, stop immediately and tell a teacher, parent, or trusted adult."
      );
    } else {
      guardrails.push(
        "Keep student PII, IEP/504 records, gradebooks, and confidential personnel or district files strictly inside district-managed systems (SIS, LMS, or official special education platforms)."
      );
      guardrails.push(
        "Verify whether an alternative tool is listed on [Approved tools web address] with a signed Data Privacy Agreement (DPA) explicitly permitting this data category before any use."
      );
      if (isIep) {
        guardrails.push(
          "If you want generic goal-structure ideas or accommodation checklists, strip every identifying detail and unique student profile first (switch to No student data or De-identified) in a district-approved tool only."
        );
      } else {
        guardrails.push(
          "To proceed safely with a district-approved AI tool, remove all names, IDs, unique incidents, and identifying cues first (switch to De-identified or No student data)."
        );
      }
      guardrails.push(
        "Report any accidental upload of student PII or confidential records to [Privacy contact email] right away."
      );
    }

    var hitlChecks = isStudent
      ? [
          "Close the prompt and do not submit any personal or classmate information.",
          "Check with your teacher or school librarian to confirm which tool is approved and safe for this task.",
          "Rewrite your question using general, anonymous terms only if your teacher allows AI on the assignment."
        ]
      : [
          "Cancel or clear the prompt before submitting any protected student or staff records.",
          "Check [Approved tools web address] or email [Privacy contact email] to confirm whether a district-vetted workflow exists.",
          "Complete sensitive record work directly in district-secured systems with full educator and team oversight.",
          "If student PII was already entered into an unapproved platform, stop using it and notify [Privacy contact email] immediately."
        ];

    var disclosureHeading = isStudent
      ? "Safe next step (message to ask your teacher)"
      : "Privacy review / incident escalation template (not a use disclosure)";
    var disclosureHint = isStudent
      ? "Disclosure does not make entering private data allowed. Use this note to ask your teacher for a safe alternative."
      : "Disclosure cannot authorize entering PII into an unapproved tool. Use this template to request a privacy review or report an accidental upload.";
    var disclosureText = isStudent
      ? "Hi [Teacher Name], I want to make sure I protect my privacy while working on [Assignment Name]. Which district-approved tool or offline resource should I use without entering personal information?"
      : "To: [Privacy contact email]\nSubject: AI Tool Privacy Review / Guidance Request (" +
        TASKS[task].label +
        ")\n\nHello Privacy Team, I am reviewing a " +
        TASKS[task].label.toLowerCase() +
        " workflow as a " +
        ROLES[role].label.toLowerCase() +
        " that involves protected student records. Before entering any student information into an AI tool, please confirm whether a district-approved platform on [Approved tools web address] is authorized for this data type or advise on the approved district workflow.";

    return {
      tier: "red",
      headline: headline,
      permissionLabel: "Prohibited - Protected Data / FERPA Stop",
      rationale: rationale,
      guardrails: guardrails,
      hitlChecks: hitlChecks,
      disclosureHeading: disclosureHeading,
      disclosureHint: disclosureHint,
      disclosureText: disclosureText,
      relatedLinks: getRelatedLinks(role, task, "red")
    };
  }

  function buildStudentGuidance(task, sensitivity) {
    var isDeid = sensitivity === "de-identified";

    if (task === "student-brainstorming" && !isDeid) {
      return {
        tier: "green",
        headline: "Approved when your teacher sets Level 1 (Planning Only) or higher on the assignment.",
        permissionLabel: "Classroom Level 1+ (Planning Only / Guided Collaboration)",
        rationale:
          "Using a district-approved AI tool with zero personal data to generate topic angles, study questions, or outline options can support early brainstorming without replacing your own writing or reasoning. Always confirm your teacher's assignment rule first and follow your grade-band expectations (K-2 teacher-modeled only; 3-5 teacher-supervised; 6-12 with teacher permission).",
        guardrails: [
          "Confirm your teacher's assignment directions explicitly allow AI for brainstorming (Level 1, 2, or 3). If the assignment is Level 0 (No AI) or unclear, ask first.",
          "Use only a district-approved AI tool appropriate for your grade band; never create personal accounts on unapproved sites.",
          "Keep your prompt free of personal details about yourself, classmates, or teachers.",
          "Do your own thinking, outlining, and writing - do not copy and paste AI answers as your submitted work."
        ],
        hitlChecks: [
          "Check every AI-suggested idea or fact against class notes, textbooks, or trusted sources.",
          "Choose and develop the ideas in your own words and save your notes or draft history.",
          "Add a brief AI disclosure note at the end of your assignment explaining how you used the tool."
        ],
        disclosureHeading: "Ready-to-copy student assignment disclosure",
        disclosureHint: "Paste at the end of your assignment or reflection when your teacher allows AI brainstorming.",
        disclosureText:
          "AI Disclosure: With teacher permission (Level 1 - Planning Only), I used [Tool Name] to brainstorm initial topic ideas and questions for this assignment. I selected the direction, verified all facts, and wrote the entire final work myself.",
        relatedLinks: getRelatedLinks("student", task, "green")
      };
    }

    if (task === "student-brainstorming" && isDeid) {
      return {
        tier: "yellow",
        headline: "Approved with teacher permission, privacy verification, and student disclosure.",
        permissionLabel: "Classroom Level 1+ (Verify De-identification & Disclose)",
        rationale:
          "When brainstorming with classroom scenarios or group project notes that have been de-identified, students must double-check that no classmate names, school details, or recognizable personal stories remain in the prompt, and must follow the teacher's AI permission level.",
        guardrails: [
          "Confirm your teacher allows AI on this assignment (Level 1 or higher) and follow grade-band tool rules.",
          "Double-check that all classmate names, initials, teacher names, and recognizable details are completely removed.",
          "Use AI only to spark ideas or questions - complete the actual project thinking and writing yourself."
        ],
        hitlChecks: [
          "Re-read your prompt before submitting to confirm zero private or recognizable details remain.",
          "Verify any claims or examples AI suggests using reliable classroom or library sources.",
          "Include a brief AI disclosure note on your submitted assignment."
        ],
        disclosureHeading: "Ready-to-copy student assignment disclosure",
        disclosureHint: "Paste at the end of your assignment when your teacher permits AI planning support.",
        disclosureText:
          "AI Disclosure: With teacher permission, I used [Tool Name] with anonymous, de-identified notes to brainstorm options for this project. No personal information was entered, and I created and checked all final work myself.",
        relatedLinks: getRelatedLinks("student", task, "yellow")
      };
    }

    if (task === "writing") {
      return {
        tier: "yellow",
        headline: "Approved only when your teacher allows Level 1 or Level 2 support, with your own draft and disclosure.",
        permissionLabel: "Classroom Level 1 (Planning) or Level 2 (Editing & Feedback)",
        rationale:
          "Writing builds critical thinking and communication skills. Research on K-12 learning (Bastani et al., 2025; Fan et al., 2025) shows that letting AI draft work weakens independent skill transfer. Students may use a district-approved AI tool for grammar, clarity, or structure feedback only when the teacher permits it, after writing their own draft first.",
        guardrails: [
          "Check your assignment directions first: never use AI on a Level 0 (No AI) writing task.",
          "Write your own draft before asking an approved AI tool for editing suggestions or clarity feedback.",
          "Do not copy and paste AI-generated paragraphs or essays and submit them as your own work.",
          "Keep your prompt free of personal details, full names, or private stories about yourself or others."
        ],
        hitlChecks: [
          "Keep your outline and document revision history so you can show your writing process.",
          "Review every grammar or phrasing suggestion yourself and reject changes that alter your meaning or voice.",
          "Be ready to explain your ideas and revisions aloud if your teacher asks.",
          "Include an honest AI disclosure note naming the tool and how it helped."
        ],
        disclosureHeading: "Ready-to-copy student writing disclosure",
        disclosureHint: "Add at the end of your essay, lab report, or written assignment when Level 2 feedback is permitted.",
        disclosureText:
          "AI Disclosure: Following assignment guidelines (Level 2 - Editing and Feedback), I wrote my own draft first and used [Tool Name] to check grammar and clarity suggestions. I reviewed every suggestion, made my own revisions, and preserved my draft history.",
        relatedLinks: getRelatedLinks("student", task, "yellow")
      };
    }

    if (task === "feedback-grading") {
      return {
        tier: "yellow",
        headline: "Approved for self-check study feedback on your own work only when your teacher permits Level 2.",
        permissionLabel: "Classroom Level 2 (Editing & Feedback - Self-Check Only)",
        rationale:
          "Students may use a district-approved AI tool to get practice feedback against a teacher rubric on their own draft only when the teacher allows Level 2 support. AI cannot replace teacher grading, and you must never paste another student's work or private information into an AI tool.",
        guardrails: [
          "Verify your teacher permits AI feedback on this assignment before pasting your draft.",
          "Paste only your own de-identified draft text and rubric criteria - never paste a classmate's work or personal details.",
          "Remember that AI feedback can be wrong or miss your teacher's exact learning objective."
        ],
        hitlChecks: [
          "Compare AI feedback directly against your teacher's rubric and class examples.",
          "Decide for yourself what to revise rather than letting AI rewrite your work.",
          "Keep your draft history and disclose that you used AI for self-check feedback."
        ],
        disclosureHeading: "Ready-to-copy student self-feedback disclosure",
        disclosureHint: "Add to your assignment submission when teacher-approved AI self-feedback is used.",
        disclosureText:
          "AI Disclosure: With teacher permission (Level 2 - Editing and Feedback), I used [Tool Name] to receive practice feedback on my own draft using the assignment rubric. I made all revisions myself and kept my earlier drafts.",
        relatedLinks: getRelatedLinks("student", task, "yellow")
      };
    }

    if (task === "research") {
      return {
        tier: "yellow",
        headline: "Approved for generating search questions or background overviews only - never cite AI as a primary source.",
        permissionLabel: "Classroom Level 1-3 (Verify Every Fact & Citation)",
        rationale:
          "Generative AI predicts likely text patterns; it does not know what is true and routinely fabricates quotes, statistics, and citations (hallucinations). Under Domain 4 (Digital Citizenship), students must verify every claim in trustworthy primary sources, library databases, or textbooks and follow teacher AI rules.",
        guardrails: [
          "Confirm your teacher allows AI during the research stage and use only a district-approved tool for your grade band.",
          "Never treat an AI summary as a verified fact or copy AI-generated citations without opening and reading the real source.",
          "Watch for one-sided or biased perspectives in AI summaries and seek multiple reliable sources.",
          "Never enter personal details or private information into research prompts."
        ],
        hitlChecks: [
          "Open and verify every source, quote, date, and statistic directly from reliable library, academic, or official websites.",
          "Take notes in your own words and credit the real authors and sources you verified.",
          "Add an AI disclosure note describing how AI assisted your early exploration."
        ],
        disclosureHeading: "Ready-to-copy student research disclosure",
        disclosureHint: "Include in your bibliography, process log, or assignment footer when AI-assisted exploration is permitted.",
        disclosureText:
          "AI Disclosure: With teacher permission, I used [Tool Name] to generate initial research questions and search terms. I verified every fact, quote, and citation using independent library and primary sources, which are credited in my works cited.",
        relatedLinks: getRelatedLinks("student", task, "yellow")
      };
    }

    if (task === "lesson-planning") {
      return {
        tier: "yellow",
        headline: "Approved with teacher guidance for organizing a study plan or student-led presentation.",
        permissionLabel: "Classroom Level 1-3 (Teacher Permission & Disclosure)",
        rationale:
          "Students sometimes organize study schedules, club activities, or peer-teaching presentations. Using a district-approved AI tool with no personal data can help structure an outline when a teacher permits it, provided you check all content for accuracy and do the learning yourself.",
        guardrails: [
          "Confirm with your teacher or advisor that AI outlining is permitted for the presentation or study activity.",
          "Use only a district-approved tool allowed for your grade band and avoid entering personal or peer details.",
          "Check every explanation, practice problem, or slide bullet for accuracy before sharing with classmates."
        ],
        hitlChecks: [
          "Verify all subject facts and examples against class materials.",
          "Put explanations into your own words so you can teach or answer questions clearly.",
          "Credit any AI outline help on your final slide or study guide."
        ],
        disclosureHeading: "Ready-to-copy student presentation / study plan disclosure",
        disclosureHint: "Include on your final slide or study sheet when AI outlining was permitted.",
        disclosureText:
          "AI Disclosure: With teacher permission, I used [Tool Name] to help organize the outline and study questions for this presentation. I checked every fact against class sources and wrote the final content myself.",
        relatedLinks: getRelatedLinks("student", task, "yellow")
      };
    }

    /* Student + family-communication */
    return {
      tier: "yellow",
      headline: "Approved only for general phrasing help (such as student-led conference prep) with no personal data and adult review.",
      permissionLabel: "Adult / Teacher Review Required (No Personal Info)",
      rationale:
        "Official school-to-family communications are handled by school staff. If a student uses a district-approved AI tool to organize general talking points for a student-led conference or club announcement, keep all personal details out of the prompt and review the message with a teacher or parent/guardian.",
      guardrails: [
        "Do not type your full name, grades, home address, contact details, or private family matters into any AI tool.",
        "Use only a district-approved tool allowed for your grade band and confirm permission with your teacher or parent.",
        "Remember AI chatbots are software, not counselors or advisors for personal family issues."
      ],
      hitlChecks: [
        "Read the draft carefully to make sure it accurately reflects your own words and school facts.",
        "Have a teacher, advisor, or parent/guardian review any group or family-facing announcement before sharing.",
        "Note if AI helped organize the draft."
      ],
      disclosureHeading: "Ready-to-copy student note disclosure",
      disclosureHint: "Optional short note if AI helped organize talking points for a school activity or conference.",
      disclosureText:
        "AI Note: I used [Tool Name] with no personal information to organize general talking points, and I wrote and reviewed the final message myself.",
      relatedLinks: getRelatedLinks("student", task, "yellow")
    };
  }

  function buildStaffGuidance(role, task, sensitivity) {
    var isDeid = sensitivity === "de-identified";
    var roleLabel = ROLES[role].label;
    var rolePrefix =
      role === "administrator"
        ? "As a school or district leader, "
        : role === "staff"
          ? "As a district staff member, "
          : "As an educator, ";

    /* IEP / 504 drafting (always Yellow when none or de-identified) */
    if (task === "iep-504-drafting") {
      return {
        tier: "yellow",
        headline: isDeid
          ? "Approved only for de-identified structural phrasing in a district-approved tool, with full IEP/504 team authorship and legal review."
          : "Approved for generic template banks or accommodation checklists only, with required special education team review.",
        permissionLabel: "Human-in-the-Loop & IDEA/Section 504 Team Governance",
        rationale:
          rolePrefix +
          "you must keep all legally binding special education and Section 504 decisions grounded in individualized student data and multidisciplinary team judgment under IDEA, Section 504, and FERPA. Even without student PII, AI-generated goal stems or accommodation lists can omit legally required components, introduce non-measurable criteria, or fail to reflect individual student needs.",
        guardrails: [
          "Use only a district-vetted tool listed on [Approved tools web address] with a signed Data Privacy Agreement.",
          isDeid
            ? "Verify complete de-identification before prompting: strip student names, initials, birthdates, unique disability combinations, specific evaluation scores, school name, and dates."
            : "Keep prompts strictly generic (for example, measurable SMART goal structures or universal accessibility checklists) with zero student-specific information.",
          "Never let an AI tool determine eligibility, placement, service minutes, behavior intervention plans, or final individualized accommodations.",
          "Complete all student-specific drafting and final documentation inside the district's secure special education / 504 system."
        ],
        hitlChecks: [
          "Review every generated goal stem or accommodation idea against IDEA, Section 504, and state special education standards.",
          "Tailor all final goals, baselines, and accommodations collaboratively with the student's IEP/504 team and family.",
          "Verify plain-language accessibility and cultural responsiveness before sharing draft materials with families.",
          "Document internal workflow transparency if generic AI-assisted templates were used in preparation."
        ],
        disclosureHeading: "Ready-to-copy team preparation / template note",
        disclosureHint: "Use in internal preparation notes or staff templates (never include student PII in AI tools).",
        disclosureText:
          "Preparation Note: A district-approved AI tool ([Tool Name]) was used strictly without student personally identifiable information to draft generic wording templates and structural checklists. All individualized goals, supports, and determinations were authored, verified, and finalized by the qualified IEP/504 team.",
        relatedLinks: getRelatedLinks(role, task, "yellow")
      };
    }

    /* Family communication (always Yellow when none or de-identified) */
    if (task === "family-communication") {
      return {
        tier: "yellow",
        headline: isDeid
          ? "Approved for drafting general message structure from de-identified context - requires full human review, translation verification, and transparency."
          : "Approved for drafting general newsletters or announcements - requires human accuracy, tone, translation check, and disclosure.",
        permissionLabel: "Human Review, Translation Verification & Disclosure",
        rationale:
          "Family communications shape school-home trust and equity. District Staff Guidelines (Domains 1 and 4) permit using a district-approved AI tool to draft outlines or simplify reading levels for general notices, but require human review for factual accuracy, tone, cultural responsiveness, and verified human review for any sensitive translations.",
        guardrails: [
          "Use only a district-approved tool on [Approved tools web address].",
          isDeid
            ? "Keep all student names, grades, attendance figures, disciplinary incidents, and family contact details out of the AI prompt; add personalized details only inside your district messaging system after drafting."
            : "Keep the prompt focused on general school or classroom announcements with zero student-specific details.",
          "Never send machine-translated sensitive notices (discipline, legal rights, IEP/504 notices, safety alerts) without review by a qualified human translator.",
          "Ensure final notices meet accessibility standards (plain language, clear headings, readable contrast, and alt text for images)."
        ],
        hitlChecks: [
          "Read every sentence for factual accuracy (dates, times, policy references, and contact emails) and warm, respectful tone.",
          "Have a qualified bilingual reviewer verify translations before sending important or legally required family communications.",
          "Confirm the message aligns with school and district communication protocols.",
          "Include a brief transparency note when AI assisted in drafting or translation."
        ],
        disclosureHeading: "Ready-to-copy family communication disclosure",
        disclosureHint: "Include at the bottom of a classroom newsletter, general announcement, or translated family notice.",
        disclosureText:
          "Communication Note: A district-approved AI tool ([Tool Name]) assisted with drafting and/or plain-language formatting for this general update. No student personal information was shared with the tool, and [Educator / School Name] reviewed and verified all details before sending.",
        relatedLinks: getRelatedLinks(role, task, "yellow")
      };
    }

    /* Feedback & grading */
    if (task === "feedback-grading") {
      if (!isDeid) {
        return {
          tier: "green",
          headline: "Approved for building rubric criteria, exemplar stems, and generic feedback banks with no student data.",
          permissionLabel: "Approved (District Tool + Educator Verification)",
          rationale:
            rolePrefix +
            "you can safely use a district-approved AI tool with zero student data to draft rubric descriptors, check clarity of scoring criteria, or generate generic formative feedback stems for common misconceptions. Educator judgment remains central whenever applying those criteria to real student work.",
          guardrails: [
            "Use a district-approved AI tool listed on [Approved tools web address].",
            "Keep prompts limited to standards, assignment directions, and generic rubric language - include no student writing or records.",
            "Never rely on automated AI detection tools as standalone proof of academic dishonesty (Liang et al., 2023)."
          ],
          hitlChecks: [
            "Verify every rubric descriptor aligns with grade-level standards and your actual lesson objective.",
            "Check for bias, overly rigid phrasing, or accessibility barriers for multilingual and IEP/504 learners.",
            "Apply human judgment when scoring actual student submissions and writing final grades."
          ],
          disclosureHeading: "Ready-to-copy syllabus / assignment transparency statement",
          disclosureHint: "Optional transparency note for course syllabi or rubric handouts.",
          disclosureText:
            "Instructional Transparency: Generic rubric descriptors and study-check criteria for this course may be drafted with support from a district-approved AI tool ([Tool Name]) using no student data. All student work is evaluated, reviewed, and graded directly by the educator.",
          relatedLinks: getRelatedLinks(role, task, "green")
        };
      }

      /* Feedback & grading + de-identified => Yellow */
      return {
        tier: "yellow",
        headline: "Approved for formative feedback drafting on fully de-identified work only - educator must review every comment and assign all final grades.",
        permissionLabel: "Human-in-the-Loop Grading & Disclosure Required",
        rationale:
          "District Staff Guidelines (Domains 1, 3, and 5) and U.S. Department of Education OET guidance require keeping a qualified human educator at the center of assessment. AI may assist with rough formative feedback ideas on anonymized samples in a district-approved tool, but AI must never automatically assign final grades, evaluate personnel, or serve as standalone proof of cheating.",
        guardrails: [
          "Use only a district-approved AI tool on [Approved tools web address] whose Data Privacy Agreement forbids training on school inputs.",
          "Strip all names, student IDs, headers, file metadata, and uniquely identifying personal stories before prompting.",
          "Never allow an AI tool to generate or post final grades automatically, and never use AI for staff personnel evaluations.",
          "Do not use AI detector percentages as standalone evidence of academic misconduct; review revision history and talk with the student first."
        ],
        hitlChecks: [
          "Read the student's actual submission yourself before approving or sending any feedback.",
          "Check every AI-suggested comment for factual accuracy, supportive tone, rubric alignment, and freedom from bias (especially for multilingual learners).",
          "Determine and enter the final grade yourself based on demonstrated student mastery.",
          "Be transparent with students and families about how approved tools support formative feedback."
        ],
        disclosureHeading: "Ready-to-copy syllabus / grading feedback disclosure",
        disclosureHint: "Share in your course syllabus or assignment overview when using approved AI for formative feedback support.",
        disclosureText:
          "Feedback & Grading Disclosure: In this class, a district-approved AI tool ([Tool Name]) may occasionally assist me in organizing rough formative feedback ideas using strictly de-identified text. No student names or personal records are entered, and I personally read every submission, verify all comments, and assign all final grades.",
        relatedLinks: getRelatedLinks(role, task, "yellow")
      };
    }

    /* Lesson planning */
    if (task === "lesson-planning") {
      if (!isDeid) {
        return {
          tier: "green",
          headline: "Approved for drafting lesson hooks, leveled reading passages, practice sets, and differentiation ideas with no student data.",
          permissionLabel: "Approved (District Tool + Accuracy & Bias Check)",
          rationale:
            rolePrefix +
            "using a district-approved AI tool with zero student data for instructional planning saves preparation time while keeping student privacy fully protected. Treat every output as a rough first draft and verify content accuracy, grade-level fit, accessibility, and cultural relevance before classroom use.",
          guardrails: [
            "Use a district-approved AI tool listed on [Approved tools web address].",
            "Keep prompts focused on standards, topics, and general instructional goals without entering student details.",
            "Ensure planned lessons preserve student thinking, include off-screen balance, and state the classroom AI permission level (Level 0 to 3) clearly."
          ],
          hitlChecks: [
            "Fact-check all content, math solutions, historical claims, and reading levels before putting materials in front of students.",
            "Review materials for bias, cultural relevance, copyright compliance, and accessibility (headings, contrast, alt text, IEP/504 accommodations).",
            "Adapt examples to match your actual students and keep an offline backup ready."
          ],
          disclosureHeading: "Ready-to-copy instructional material attribution note",
          disclosureHint: "Include in lesson handouts, slides, or syllabus notes to model honest attribution.",
          disclosureText:
            "Attribution Note: Portions of this instructional material (such as practice examples or leveled reading prompts) were drafted with assistance from a district-approved AI tool ([Tool Name]) and were reviewed, fact-checked, and adapted by the educator.",
          relatedLinks: getRelatedLinks(role, task, "green")
        };
      }

      return {
        tier: "yellow",
        headline: "Approved with de-identification verification, human review, and transparency when tailoring plans from anonymized class patterns.",
        permissionLabel: "Verify De-identification, Review & Disclose",
        rationale:
          "Using anonymized class-level patterns (such as common math errors or general reading-band distributions) in a district-approved tool can help design targeted small-group scaffolds, provided no individual student can be re-identified and the educator verifies every resulting task.",
        guardrails: [
          "Use only a district-approved AI tool listed on [Approved tools web address].",
          "Remove all student names, initials, group sizes small enough to identify an individual, and specific IEP/504 profiles before prompting.",
          "Check that differentiated tasks maintain high expectations and align with documented learning plans."
        ],
        hitlChecks: [
          "Audit the prompt to verify zero direct or indirect student identifiers are present.",
          "Fact-check and edit all generated activities for grade-level accuracy, accessibility, and bias.",
          "Confirm offline and assistive technology options are available for every learner.",
          "Note AI drafting assistance transparently on shared instructional resources."
        ],
        disclosureHeading: "Ready-to-copy lesson planning transparency note",
        disclosureHint: "Include on shared curriculum materials or PLC planning notes.",
        disclosureText:
          "Planning Note: Differentiation ideas for this lesson were brainstormed using a district-approved AI tool ([Tool Name]) based solely on general, de-identified instructional patterns. No student personally identifiable information was entered, and all classroom materials were verified and adapted by the educator.",
        relatedLinks: getRelatedLinks(role, task, "yellow")
      };
    }

    /* Student brainstorming (from Teacher / Staff / Administrator perspective) */
    if (task === "student-brainstorming") {
      if (!isDeid) {
        return {
          tier: "green",
          headline: "Approved for designing structured classroom brainstorming prompts and modeling safe AI use with students.",
          permissionLabel: "Approved (Set Classroom Level 1+ & Grade-Band Rules)",
          rationale:
            "Modeling how to brainstorm with a district-approved AI tool - and showing students how to spot errors and keep their own thinking central - directly builds K-12 AI literacy (Domains 1, 4, and 5). Follow grade-band access rules: whole-class teacher demonstration in K-2, teacher-supervised approved tools in 3-5, and explicit assignment rules in 6-12.",
          guardrails: [
            "Use only a district-approved AI tool vetted for your students' grade band on [Approved tools web address].",
            "State the assignment AI permission label upfront (Level 1: Planning Only or Level 3: Guided Collaboration) and never require students to create personal accounts on external AI platforms.",
            "Require an offline or non-AI option whenever a student lacks approved access or learns better offline.",
            "Remind students before opening screens never to type personal details into any prompt."
          ],
          hitlChecks: [
            "Test your prompt in advance to check for inaccurate, off-topic, or age-inappropriate responses.",
            "Pause during class to model fact-checking and ask students what the AI missed or got wrong.",
            "Require students to document their own thinking and include a brief AI disclosure note on submitted work."
          ],
          disclosureHeading: "Ready-to-copy assignment directions (Level 1 - Planning Only)",
          disclosureHint: "Paste at the top of an assignment sheet or LMS prompt to set clear student expectations.",
          disclosureText:
            "Assignment AI Rule - Level 1 (Planning Only): You may use our district-approved AI tool ([Tool Name]) to brainstorm topics or outline ideas for this assignment. Do not enter any personal information. Write all drafts and final work yourself, verify any facts with reliable sources, and add a short AI disclosure note at the end explaining how you used the tool.",
          relatedLinks: getRelatedLinks(role, task, "green")
        };
      }

      return {
        tier: "yellow",
        headline: "Approved with human review and disclosure when using de-identified student questions or class examples to design brainstorming scaffolds.",
        permissionLabel: "Verify De-identification & Model Disclosure",
        rationale:
          "Building classroom brainstorming prompts from anonymized student questions or misconceptions can make activities more relevant, provided all student identifiers are removed, only district-approved tools are used, and classroom rules are clearly disclosed.",
        guardrails: [
          "Use only a district-approved tool vetted for the grade band on [Approved tools web address].",
          "Strip names, unique personal anecdotes, and identifiable phrasing from any class samples before entering them.",
          "Set an explicit assignment AI permission level (Level 1 to 3) and provide an accessible offline option."
        ],
        hitlChecks: [
          "Confirm zero student identifiers appear in the prompt or classroom demonstration screen.",
          "Review generated scaffolds for accuracy, age-appropriateness, and bias before student use.",
          "Model honest attribution so students see transparent disclosure as standard practice."
        ],
        disclosureHeading: "Ready-to-copy classroom activity disclosure",
        disclosureHint: "Include in assignment directions or slide notes for students.",
        disclosureText:
          "Activity Note (Level 1 - Planning Only): Today's brainstorming prompts were prepared with help from a district-approved AI tool ([Tool Name]) using anonymized class topics with no student personal data. Students using the approved tool for brainstorming should keep prompts anonymous, verify ideas, and include a brief AI disclosure note.",
        relatedLinks: getRelatedLinks(role, task, "yellow")
      };
    }

    /* Research */
    if (task === "research") {
      if (!isDeid) {
        return {
          tier: "green",
          headline: "Approved for background exploration, summarizing public documents, and generating inquiry questions - verify all citations.",
          permissionLabel: "Approved (District Tool + Primary Source Verification)",
          rationale:
            rolePrefix +
            "using a district-approved AI tool with public, non-sensitive topics is an effective way to explore background concepts or organize research questions. Because generative AI can fabricate citations and misstate policy or scientific findings, every fact and reference must be verified against authoritative primary sources.",
          guardrails: [
            "Use a district-approved AI tool listed on [Approved tools web address].",
            "Enter only public or non-confidential information - never paste unreleased district budgets, security plans, legal advice, or personnel matters.",
            "Never rely on AI-generated citations, legal interpretations, or statistics without reading the original source."
          ],
          hitlChecks: [
            "Open and verify every cited study, statute, standard, or URL directly from its official publisher.",
            "Cross-check findings for omissions, outdated dates, or one-sided framing.",
            "Credit original authors and sources accurately in any presentation, memo, or curriculum guide."
          ],
          disclosureHeading: "Ready-to-copy research & synthesis attribution note",
          disclosureHint: "Include in planning briefs, committee handouts, or curriculum research notes.",
          disclosureText:
            "Research Attribution Note: A district-approved AI tool ([Tool Name]) assisted with initial background exploration and organizing public reference materials. No student or confidential district data was entered, and all cited facts, standards, and sources were independently verified by the author.",
          relatedLinks: getRelatedLinks(role, task, "green")
        };
      }

      return {
        tier: "yellow",
        headline: "Approved with human verification and disclosure when summarizing de-identified aggregate trends in a district-approved tool.",
        permissionLabel: "Verify Aggregation, Accuracy & Disclose",
        rationale:
          "Summarizing de-identified survey themes or aggregate program trends in a district-approved AI tool can speed up analysis, but carries re-identification risk for small subgroups and risk of mathematical or interpretive errors. Human verification and transparent disclosure are required.",
        guardrails: [
          "Use only a district-approved tool on [Approved tools web address] with a signed Data Privacy Agreement prohibiting model training on inputs.",
          "Suppress small-cell counts and remove open-ended comments that could identify individual students, families, or staff members.",
          "Never use AI to calculate official accountability metrics, legal compliance reports, or personnel evaluations without independent spreadsheet/statistical verification."
        ],
        hitlChecks: [
          "Verify that no individual can be indirectly identified from combined demographics, school names, or unique comments.",
          "Re-verify every number, percentage, and thematic quote directly against the original dataset.",
          "Check summaries for bias or misrepresentation of underrepresented groups.",
          "Disclose AI summarization support clearly in the resulting report or board/staff brief."
        ],
        disclosureHeading: "Ready-to-copy report / synthesis disclosure",
        disclosureHint: "Include in internal reports, pilot summaries, or committee presentations.",
        disclosureText:
          "Methodology Note: A district-approved AI tool ([Tool Name]) assisted with summarizing de-identified, aggregated themes from this dataset. No personally identifiable student or staff information was entered, and all figures and conclusions were independently verified by district staff.",
        relatedLinks: getRelatedLinks(role, task, "yellow")
      };
    }

    /* Writing (Teacher / Staff / Administrator) */
    if (!isDeid) {
      return {
        tier: "green",
        headline: "Approved for rough first-draft outlines, templates, and editing assistance with no student or confidential data.",
        permissionLabel: "Approved (District Tool + Human Editing & Verification)",
        rationale:
          rolePrefix +
          "using a district-approved AI tool with zero student or confidential data to draft routine outlines, meeting agendas, or plain-language copy is an approved productivity practice. Treat AI text as a rough first draft: review, fact-check, and edit every word so you remain fully accountable for the final document.",
        guardrails: [
          "Use a district-approved AI tool listed on [Approved tools web address].",
          "Keep prompts free of student PII, confidential personnel files, unreleased assessments, or district security details.",
          "Ensure final documents follow district accessibility practices (clear headings, plain language, and readable formatting)."
        ],
        hitlChecks: [
          "Verify all dates, policy numbers, names, and factual claims before publishing or sharing.",
          "Edit the voice and structure so the final document reflects authentic local context and accurate district policy.",
          "Add an attribution note when AI substantially assisted with public-facing guides or instructional documents."
        ],
        disclosureHeading: "Ready-to-copy document attribution statement",
        disclosureHint: "Include in public guides, handbooks, or shared instructional documents when AI assisted with drafting.",
        disclosureText:
          "Drafting Attribution: A district-approved AI tool ([Tool Name]) was used to assist with outlining and editing this document using non-confidential information. All facts, policy references, and final wording were reviewed and approved by [Author / Department].",
        relatedLinks: getRelatedLinks(role, task, "green")
      };
    }

    /* Writing + de-identified */
    return {
      tier: "yellow",
      headline: "Approved with de-identification check, full human editing, and disclosure for drafts based on anonymized context.",
      permissionLabel: "Human Review & Disclosure Required",
      rationale:
        "Drafting memos, grant narratives, or instructional case examples from de-identified context requires careful checking to prevent accidental re-identification, preserve factual accuracy, and keep human authorship and accountability transparent.",
      guardrails: [
        "Use only a district-approved AI tool listed on [Approved tools web address].",
        "Strip all student names, staff names, unique incidents, and identifying details before prompting.",
        "Never use AI to write confidential personnel evaluations, legal determinations, or student discipline narratives."
      ],
      hitlChecks: [
        "Confirm the prompt contains zero direct or indirect identifiers before running it.",
        "Verify every claim, number, and policy citation in the draft against primary district records.",
        "Rewrite and refine the draft to ensure accuracy, fairness, and accessibility.",
        "Disclose AI drafting assistance transparently to readers or collaborators."
      ],
      disclosureHeading: "Ready-to-copy writing disclosure statement",
      disclosureHint: "Include in memos, grant drafts, or shared reports where AI assisted with anonymized material.",
      disclosureText:
        "Drafting Disclosure: A district-approved AI tool ([Tool Name]) assisted with structuring and editing this draft using strictly de-identified information. No personally identifiable student or staff records were entered, and [Author / Role] verified and finalized all content.",
      relatedLinks: getRelatedLinks(role, task, "yellow")
    };
  }

  function init() {
    var form = document.getElementById("triage-form");
    if (!form) return;

    var statusBanner = document.getElementById("triage-status-banner");
    var statusIconWrap = document.getElementById("triage-status-icon-wrap");
    var statusBadge = document.getElementById("triage-status-badge");
    var statusHeadline = document.getElementById("triage-status-headline");
    var summaryRole = document.getElementById("triage-summary-role");
    var summaryTask = document.getElementById("triage-summary-task");
    var summarySensitivity = document.getElementById("triage-summary-sensitivity");
    var summaryPermission = document.getElementById("triage-summary-permission");
    var summaryDomain = document.getElementById("triage-summary-domain");
    var rationaleEl = document.getElementById("triage-rationale");
    var guardrailsList = document.getElementById("triage-guardrails");
    var hitlList = document.getElementById("triage-hitl");
    var disclosureHeading = document.getElementById("triage-disclosure-heading");
    var disclosureHint = document.getElementById("triage-disclosure-hint");
    var disclosureTextEl = document.getElementById("triage-disclosure-text");
    var relatedLinksEl = document.getElementById("triage-related-links");
    var copyBtn = document.getElementById("triage-copy-btn");
    var copyStatus = document.getElementById("triage-copy-status");
    var resetBtn = document.getElementById("triage-reset-btn");
    var printBtn = document.getElementById("triage-print-btn");
    var liveRegion = document.getElementById("triage-live-region");
    var presetButtons = document.querySelectorAll("[data-triage-preset]");

    var currentDisclosureText = "";
    var copyResetTimer = null;

    function getSelectedValue(name, fallback) {
      var checked = form.querySelector('input[name="' + name + '"]:checked');
      return checked ? checked.value : fallback;
    }

    function setSelectedValue(name, value) {
      var target = form.querySelector('input[name="' + name + '"][value="' + value + '"]');
      if (target) {
        target.checked = true;
      }
    }

    function renderList(container, items) {
      container.textContent = "";
      for (var i = 0; i < items.length; i++) {
        var li = document.createElement("li");
        li.textContent = items[i];
        container.appendChild(li);
      }
    }

    function renderRelatedLinks(container, links) {
      container.textContent = "";
      for (var i = 0; i < links.length; i++) {
        var li = document.createElement("li");
        var a = document.createElement("a");
        a.href = links[i].href;
        a.textContent = links[i].label;
        li.appendChild(a);
        container.appendChild(li);
      }
    }

    function updatePresetStates(role, task, sensitivity) {
      for (var i = 0; i < presetButtons.length; i++) {
        var btn = presetButtons[i];
        var key = btn.getAttribute("data-triage-preset");
        var preset = PRESETS[key];
        var isMatch =
          preset &&
          preset.role === role &&
          preset.task === task &&
          preset.sensitivity === sensitivity;
        btn.setAttribute("aria-pressed", isMatch ? "true" : "false");
        if (isMatch) {
          btn.classList.add("is-active");
        } else {
          btn.classList.remove("is-active");
        }
      }
    }

    function announce(message) {
      if (!liveRegion) return;
      liveRegion.textContent = "";
      window.setTimeout(function () {
        liveRegion.textContent = message;
      }, 30);
    }

    function render(shouldAnnounce, customAnnouncement) {
      var role = getSelectedValue("triage-role", "teacher");
      var task = getSelectedValue("triage-task", "lesson-planning");
      var sensitivity = getSelectedValue("triage-sensitivity", "none");

      var result = evaluateScenario(role, task, sensitivity);
      var meta = TIER_META[result.tier];

      statusBanner.classList.remove(
        "triage-status--green",
        "triage-status--yellow",
        "triage-status--red"
      );
      statusBanner.classList.add(meta.cssClass);
      statusBanner.setAttribute("data-tier", result.tier);

      statusIconWrap.innerHTML = meta.iconSvg;
      statusBadge.textContent = meta.badge;
      statusHeadline.textContent = result.headline;

      summaryRole.textContent = ROLES[role].label;
      summaryTask.textContent = TASKS[task].label;
      summarySensitivity.textContent = SENSITIVITIES[sensitivity].label;
      summaryPermission.textContent = result.permissionLabel;
      summaryDomain.textContent = TASKS[task].domain;

      rationaleEl.textContent = result.rationale;
      renderList(guardrailsList, result.guardrails);
      renderList(hitlList, result.hitlChecks);

      disclosureHeading.textContent = result.disclosureHeading;
      disclosureHint.textContent = result.disclosureHint;
      currentDisclosureText = result.disclosureText;
      disclosureTextEl.textContent = result.disclosureText;

      renderRelatedLinks(relatedLinksEl, result.relatedLinks);
      updatePresetStates(role, task, sensitivity);

      if (copyStatus) {
        copyStatus.textContent = "";
      }

      if (shouldAnnounce) {
        var msg =
          customAnnouncement ||
          "Guidance updated: " +
            meta.announcement +
            ". Scenario: " +
            ROLES[role].label +
            ", " +
            TASKS[task].label +
            ", " +
            SENSITIVITIES[sensitivity].label +
            ".";
        announce(msg);
      }
    }

    function fallbackCopyText(text) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      var copied = false;
      try {
        copied = document.execCommand("copy");
      } catch (_err) {
        copied = false;
      }
      document.body.removeChild(ta);
      return copied;
    }

    function setCopyFeedback(success, message) {
      if (copyStatus) {
        copyStatus.textContent = message;
      }
      if (copyBtn) {
        if (copyResetTimer) {
          window.clearTimeout(copyResetTimer);
        }
        var labelSpan = copyBtn.querySelector("[data-copy-label]");
        if (labelSpan) {
          labelSpan.textContent = success ? "Copied" : "Copy failed";
          copyResetTimer = window.setTimeout(function () {
            labelSpan.textContent = "Copy statement";
          }, 2600);
        }
      }
    }

    form.addEventListener("change", function () {
      render(true);
    });

    for (var i = 0; i < presetButtons.length; i++) {
      presetButtons[i].addEventListener("click", function (event) {
        var btn = event.currentTarget;
        var key = btn.getAttribute("data-triage-preset");
        var preset = PRESETS[key];
        if (!preset) return;
        setSelectedValue("triage-role", preset.role);
        setSelectedValue("triage-task", preset.task);
        setSelectedValue("triage-sensitivity", preset.sensitivity);
        render(
          true,
          "Preset loaded: " +
            preset.label +
            ". Guidance updated to " +
            TIER_META[evaluateScenario(preset.role, preset.task, preset.sensitivity).tier].announcement +
            "."
        );
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        setSelectedValue("triage-role", "teacher");
        setSelectedValue("triage-task", "lesson-planning");
        setSelectedValue("triage-sensitivity", "none");
        render(
          true,
          "Selections reset to default: Teacher, Lesson planning, No student data. Guidance: Green - Approved."
        );
      });
    }

    if (printBtn) {
      printBtn.addEventListener("click", function () {
        window.print();
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        if (!currentDisclosureText) return;

        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          navigator.clipboard
            .writeText(currentDisclosureText)
            .then(function () {
              setCopyFeedback(true, "Statement copied to clipboard.");
            })
            .catch(function () {
              var ok = fallbackCopyText(currentDisclosureText);
              setCopyFeedback(
                ok,
                ok
                  ? "Statement copied to clipboard."
                  : "Unable to copy automatically. Select the text box above and copy manually."
              );
            });
        } else {
          var ok = fallbackCopyText(currentDisclosureText);
          setCopyFeedback(
            ok,
            ok
              ? "Statement copied to clipboard."
              : "Unable to copy automatically. Select the text box above and copy manually."
          );
        }
      });
    }

    /* Initial render */
    render(false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
