const express = require("express");
const multer = require("multer");
const app = express();
const fs = require("fs");
const csv = require("csvtojson");
const nodemailer = require("nodemailer");
// const dotenv = require("dotenv");
// dotenv.config(); // Load environment variables
const crypto = require("crypto");
// const bcrypt = require("bcrypt");
const bcrypt = require("bcryptjs");

const jwt = require("jsonwebtoken");
// const cookie = require("cookie-parser");
const path = require("path");
// const pdf = require("html-pdf");
const PDFDocuments = require("pdfkit");
const { PDFDocument } = require("pdf-lib");
// const mergeImg = require('merge-img');
const xlsx = require("xlsx");
const imaps = require("imap-simple");
const { google } = require("googleapis");
const { simpleParser } = require("mailparser");
const { v4: uuidv4 } = require("uuid"); // Import UUID package
const streamifier = require("streamifier");
const stream = require("stream");

// Middleware to parse JSON bodies
app.use(express.json());

// Enable CORS for all routes
const cors = require("cors");
app.use(cors());

//Middleware:-
app.use(function (req, res, next) {
  res.header("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept"
  );
  res.header(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, PATCH, HEAD, OPTIONS"
  );
  next();
});


// ====== Gmail API Integration ======
const { oAuth2Client, TOKEN_PATH, SCOPESS } = require("../gmailAuth");

// Generate Auth URL
app.get("/auth", (req, res) => {
  const authUrl = oAuth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: SCOPESS,
  });
  res.redirect(authUrl);
});

// OAuth Callback
app.get("/oauth2callback", async (req, res) => {
  const code = req.query.code;
  if (!code) return res.status(400).send("❌ No code provided");

  try {
    const { tokens } = await oAuth2Client.getToken(code);
    oAuth2Client.setCredentials(tokens);

    // Save tokens
    fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens, null, 2));
    res.send("✅ Authorization successful! Tokens saved.");
  } catch (err) {
    console.error("Error retrieving access token", err);
    res.status(500).send("Error retrieving access token");
  }
});

// const SCOPESS = [
//   "https://www.googleapis.com/auth/gmail.readonly", // to read emails
//   "https://www.googleapis.com/auth/gmail.modify",   // to mark as read/delete
//   "https://www.googleapis.com/auth/gmail.send"      // to send emails
// ];

// const credentials = require("../credentials.json"); // client_id, client_secret, redirect_uris

// const { client_secret, client_id, redirect_uris } = credentials.web;
// const oAuth2Client = new google.auth.OAuth2(
//   client_id,
//   client_secret,
//   redirect_uris[0]
// );

// // Generate auth URL
// const authUrl = oAuth2Client.generateAuthUrl({
//   access_type: "offline",
//   prompt: "consent",
//   scope: SCOPESS,
// });
// console.log("Authorize this app by visiting this url:", authUrl);


// // Load credentials.json
// const TOKEN_PATH = path.join(__dirname, "../token.json");

// // Step 1: Start auth
// app.get("/auth", (req, res) => {
//   const authUrl = oAuth2Client.generateAuthUrl({
//     access_type: "offline",
//     scope: process.env.GMAIL_SCOPE.split(" "),
//   });
//   res.redirect(authUrl);
// });

// // Step 2: Handle callback
// app.get("/oauth2callback", async (req, res) => {
//   const code = req.query.code;

//   if (!code) return res.status(400).send("No code provided");

//   try {
//     const { tokens } = await oAuth2Client.getToken(code);
//     oAuth2Client.setCredentials(tokens);

//     // Save tokens
//     fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens));
//     res.send("✅ Authorization successful! Tokens saved. Now you can send/read emails.");
//   } catch (err) {
//     console.error("Error retrieving access token", err);
//     res.status(500).send("Error retrieving access token");
//   }
// });

//JWT Authorization and Authentication Starts*****************************************************************************************************
const jwt_key = "secretKey12345678";
// const jwtExpiryTime = 30; // expiration time set to 30 seconds

//Authorization
const authorizeToken = (req, res, next) => {
  if (!req.user) {
    return res.status(403).json({ message: "Access Forbidden: token only" });
  }
  next();
};

//Authentication
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Extract token from Bearer header

  if (!token) {
    return res
      .status(401)
      .json({ message: "Access Denied: No token provided" });
  }

  const cleanToken = token.replace(/['"]+/g, ""); // Remove any single or double quotes

  jwt.verify(cleanToken, jwt_key, (err, user) => {
    if (err) {
      if (err.name === "TokenExpiredError") {
        return res
          .status(401)
          .json({ message: "Token has expired, please log in again" });
      }
      return res.status(403).json({ message: "Access Denied: Invalid token" });
    }
    req.user = user;
    next();
  });
};

//JWT Authorization and Authentication Ends*******************************************************************************************************

const { sendEmail } = require("../gmailService");

// Set up Google Drive API credentials
const SCOPES = ["https://www.googleapis.com/auth/drive.file"];

// Load your downloaded service account key JSON
const keys = require("../googledrive.json");
const FOLDER_ID = '1ejTuQ-0h3pNvRmW46s23_L3lhI72f1us'; // Replace with the folder ID of 'IMWDOCUMENTS'

const auth = new google.auth.JWT({
  email: keys.client_email,
  key: keys.private_key,
  scopes: ["https://www.googleapis.com/auth/drive"],
  subject: "admin@albrandztechnology.com", // replace with actual user email in your workspace
});

// Create Google Drive instance
const drive = google.drive({ version: "v3", auth });

//Database MongoDB Connection:-
const mongoDB = require("./db_connection.js");
mongoDB();

//----------------------------------------------------------------------MODELS--------------------------------------------------------------------------------------------------
const User = require("../models/import_file.js");
const UserData = require("../models/manage_users.js");
const UserOTP = require("../models/userOTP.js");
const PasswordOTPverification = require("../models/passwordOTPVerification.js");
//models patent's:----------------------------------------------------------------------------------------------------------
const Patient = require("../models/patientList.js");
const You_Assigned = require("../models/assignedPatientByMe.js");
const ReferredBy = require("../models/referredBy.js");
//models reCaptcha's:--------------------------------------------------------------------------------------------------------
const ReCaptcha = require("../models/reCaptcha.js");
//models savePDFDrive:--------------------------------------------------------------------------------------------------------
const SavePDFDrive = require("../models/savePDFDrive.js");

//models masterdata:----------------------------------------------------------------------------------------------------------
const City = require("../models/city");
const State = require("../models/states");
const Country = require("../models/country");
const Department = require("../models/department");
const Relation = require("../models/relation");
const Role = require("../models/role");
const Gender = require("../models/gender");
const Age = require("../models/age");
const FAQ_Menu = require("../models/faq-menu");
const FAQ_Category = require("../models/faq-categories");
const Status = require("../models/status");
const Account_Status = require("../models/account_status");
const Access_Status = require("../models/access_status");
const Job_Title = require("../models/job_title");
const Pick_Drop_Points = require("../models/pick_drop_points");
const Hospital = require("../models/hospitals");
const Company = require("../models/company");
const Release = require("../models/release");
const NearByIndianEmbassy = require("../models/nearByIndianEmbassy.js");
const LengthOfStay = require("../models/lengthOfStay.js");

//models configuration:--------------------------------------------------------------------------------------------------------
const Mail_Template = require("../models/mail_template");
const Mail_Setting = require("../models/mail_setting");
const Mail_Test = require("../models/mail_test");
const Mail_Icoming_Setting = require("../models/mail_incoming_setting");

const SMS_Template = require("../models/sms_template");
const SMS_Setting = require("../models/sms_setting");
const Doctype = require("../models/doctype");
const Logo = require("../models/logo");
//operation:-------------------------------------------------------------------------------------------------------------------
const HospitalResponse = require("../models/hospital_response");
//operation:-------------------------------------------------------------------------------------------------------------------
const Appointment = require("../models/appointment.js");
const Invitation = require("../models/invitation.js");
const PickDrop = require("../models/pick&Drop.js");
const Doctor_Profile = require("../models/doctor's_profile.js");
const Consultation = require("../models/online_consultation.js");
const Add_Faq = require("../models/add_faq's.js");
//Email Response:--------------------------------------------------------------------------------------------------------------
const EmailReportResponse = require("../models/emailReportResponse.js");
const EmailAppointmentResponse = require("../models/emailAppointmentResponse.js");
const EmailInvitationResponse = require("../models/emailInvitationResponse.js");
const EmailPickDropResponse = require("../models/emailPickDropResponse.js");
const EmailOnlineConsultationResponse = require("../models/emailOnlineConsultation.js");
const Email_Reply = require("../models/emailReply.js");
//Notifications:--------------------------------------------------------------------------------------------------------------
const Notification = require("../models/notifications.js");

//invoice Status:----------------------------------------------------------------------------------------------------------
const InvoiceStatus = require("../models/invoice_status.js");
//Currency Name:----------------------------------------------------------------------------------------------------------
const Currency = require("../models/currency.js");
//Payment Mode:----------------------------------------------------------------------------------------------------------
const PaymentMode = require("../models/payment_mode.js");
//Address Bank:----------------------------------------------------------------------------------------------------------
const InvoiceAddressBank = require("../models/invoice_address_bank.js");
//Invoices Attendant:----------------------------------------------------------------------------------------------------------
const InvoiceAttendant = require("../models/invoice_attendant.js");
//Invoices Year Range:----------------------------------------------------------------------------------------------------------
const InvoiceYearRange = require("../models/invoice_year_range.js");

// Create a transporter for nodemailer
async function findMailSettings() {
  try {
    const mail_settings = await Mail_Setting.find();
    return mail_settings;
  } catch (error) {
    console.error("Error fetching mail settings:", error);
    throw error;
  }
}
async function findIncomingMailSettings() {
  try {
    const mail_settings = await Mail_Icoming_Setting.find();
    return mail_settings;
  } catch (error) {
    console.error("Error fetching mail settings:", error);
    throw error;
  }
}
// Wrap the transporter creation in an async function to handle asynchronous operations
async function createTransporter() {
  try {
    const mailSettings = await findMailSettings();
    const fndMail = mailSettings[0];

    const transporter = nodemailer.createTransport({
      host: fndMail.mailsetting_hostname,
      port: fndMail.mailsetting_port,
      secure: true,
      auth: {
        user: fndMail.mailsetting_username,
        pass: fndMail.mailsetting_password,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });
    return transporter;
  } catch (error) {
    console.error("Error creating transporter:", error);
    throw error;
  }
}

// Function to create IMAP configuration using fndMail settings
async function createIMAPConfig() {
  try {
    const mailSettings = await findIncomingMailSettings();
    const fndMail = mailSettings[0];

    const config = {
      imap: {
        user: fndMail.mailsetting1_username,
        password: fndMail.mailsetting1_password,
        host: fndMail.mailsetting1_hostname,
        port: fndMail.mailsetting1_port,
        tls: true,
        tlsOptions: { rejectUnauthorized: false },
        authTimeout: 30000, // Set authentication timeout to 30 seconds
        connectionTimeout: 30000, // Set connection timeout to 30 seconds
        socketTimeout: 30000, // Set socket timeout to 30 seconds
      },
    };

    return config;
  } catch (error) {
    console.error("Error creating IMAP config:", error);
    throw error;
  }
}

//Resposne geeting from the email 'INBOX' using 'IMAP' ends:***************************************************************************************************

//Encrypted and crypto function starts:___________________________________________________________________
// Define a secret key for encryption/decryption
const ENCRYPTION_KEY =
  process.env.ENCRYPTION_KEY || "12345678901234561234567890123456"; // Must be 32 bytes
const ALGORITHM = "aes-256-cbc";

// Function to encrypt data
function encrypt(text) {
  const iv = crypto.randomBytes(16); // Initialization vector
  const cipher = crypto.createCipheriv(
    ALGORITHM,
    Buffer.from(ENCRYPTION_KEY),
    iv
  );
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  return iv.toString("hex") + ":" + encrypted; // IV is prepended to the encrypted data
}

// Function to decrypt data
function decrypt(text) {
  const parts = text.split(":");
  const iv = Buffer.from(parts.shift(), "hex");
  const encryptedText = Buffer.from(parts.join(":"), "hex");
  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    Buffer.from(ENCRYPTION_KEY),
    iv
  );
  let decrypted = decipher.update(encryptedText, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}
//Encrypted and crypto function ends:______________________________________________________________________
let passwordStore = "";

//Function Starts:
async function mergeFilesIntoPDF(basePdfPath, replyFiles) {
  const basePdfBytes = fs.readFileSync(basePdfPath);
  // const basePdfDoc = await PDFDocument.load(basePdfBytes);
  const basePdfDoc = await PDFDocument.load(basePdfBytes, {
    ignoreEncryption: true,
  });

  for (const file of replyFiles) {
    const filePath = path.join(uploadDirectoryReply, file.filename);
    const fileExt = path.extname(file.originalname).toLowerCase();

    if (fileExt === ".pdf") {
      const additionalPdfBytes = fs.readFileSync(filePath);
      const additionalPdf = await PDFDocument.load(additionalPdfBytes);
      const copiedPages = await basePdfDoc.copyPages(
        additionalPdf,
        additionalPdf.getPageIndices()
      );
      copiedPages.forEach((page) => basePdfDoc.addPage(page));
    } else {
      // If image, embed into a new PDF page
      try {
        const imageBytes = fs.readFileSync(filePath);
        let image;

        if (fileExt === ".jpg" || fileExt === ".jpeg") {
          image = await basePdfDoc.embedJpg(imageBytes);
        } else if (fileExt === ".png") {
          image = await basePdfDoc.embedPng(imageBytes);
        } else {
          console.warn(
            `Skipping unsupported image format: ${file.originalname}`
          );
          continue;
        }

        if (image) {
          const page = basePdfDoc.addPage();
          const { width, height } = image.scale(0.5);
          page.drawImage(image, {
            x: 50,
            y: 300,
            width,
            height,
          });
        }
      } catch (error) {
        console.error(
          `Failed to embed image ${file.originalname}:`,
          error.message
        );
        continue;
      }
    }
  }

  const mergedPdfBytes = await basePdfDoc.save();
  const mergedPdfPath = path.join(
    uploadDirectoryReply,
    `Merged-${Date.now()}.pdf`
  );
  fs.writeFileSync(mergedPdfPath, mergedPdfBytes);
  return mergedPdfPath;
}
//Function Ends:

//........................................................ OPERATIONS ..................................................................................
const uploadDirectory0 = path.join(
  __dirname,
  "..",
  "..",
  "my-app",
  "upload",
  "import_file"
);

// Ensure the upload directory exists
if (!fs.existsSync(uploadDirectory0)) {
  fs.mkdirSync(uploadDirectory0, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDirectory0);
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname); // Use original filename
  },
});
const upload = multer({ storage: storage });

app.post(
  "/importUser",
  authenticateToken,
  authorizeToken,
  upload.single("file"),
  async function (req, res, next) {
    try {
      const { users } = await mongoDB();
      const originalFileName = req.file.originalname;

      // Check if a file with the same name already exists
      const existingFileByName = await User.findOne({
        file_name: originalFileName,
      });

      if (existingFileByName) {
        return res
          .status(400)
          .send(
            `A file name "${originalFileName}" already exists. Please upload another file.`
          );
      }
      const userData = [];
      const generateFileId = () => {
        return (
          "CRM-" + String(Math.floor(Math.random() * 100000)).padStart(5, "0")
        );
      };
      const file_id = generateFileId();

      let hasValidContact = false; // Flag to track if there's at least one valid contact
      let hasInvalidMobile = false; // Flag to track invalid mobile numbers

      // Helper function to generate a 6-character alphanumeric patient_id with exactly 3 numbers and 3 alphabets
      function generatePatientId() {
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        const nums = "0123456789";
        let result = "PRN-";
        for (let i = 0; i < 3; i++) {
          result += chars.charAt(Math.floor(Math.random() * chars.length));
          result += nums.charAt(Math.floor(Math.random() * nums.length));
        }
        return result;
      }

      // Read XLSX file and populate userData array
      const workbook = xlsx.readFile(req.file.path);
      const sheetName = workbook.SheetNames[0];
      const sheetData = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

      if (!sheetData || sheetData.length === 0) {
        return res.status(400).send("Uploaded file is empty.");
      }

      // Fetch all user data from the database
      const allExistingData = await User.find();

      const patientIdMap = new Map();
      allExistingData.forEach((file) => {
        file.userData.forEach((existingUser) => {
          const key = `${existingUser.patient_mobile}-${existingUser.patient_email}-${existingUser.relation}`;
          patientIdMap.set(key, existingUser.patient_id);
        });
      });

      let totalLeads = sheetData.length;
      let mobileDuplicates = 0;
      let emailDuplicates = 0;
      let freshLeads = 0;
      let mobileDuplicateCheck = {};
      let emailDuplicateCheck = {};
      let errors = []; // To collect all row errors

      // Define country, relation, and department arrays to match
      const countries = await Country.find();
      const relations = await Relation.find();
      const departments = await Department.find();

      for (let x = 0; x < sheetData.length; x++) {
        const currentEntry = sheetData[x];

        // Set default value for relation if it's empty
        const relation = currentEntry.relation ? currentEntry.relation : "Self";

        // Set default value for department if it's empty
        const department = currentEntry.patient_department
          ? currentEntry.patient_department
          : "OPD";

        // Set default value for country if it's empty
        const patient_countries = currentEntry.patient_country
          ? currentEntry.patient_country
          : "";

        // 🚫 Validate: patient_country must not be empty or missing
        if (
          !currentEntry.patient_country ||
          currentEntry.patient_country.toString().trim() === ""
        ) {
          errors.push({
            row: x + 1,
            error: "'patient_country' is required and cannot be empty.",
          });
          continue; // Skip this row
        }

        // Ensure spelling matches for `patient_department`, `relation`, and `patient_country`
        const isDepartmentValid = departments.some(
          (dep) => dep.department_name.trim() === department
        );
        const isRelationValid = relations.some(
          (rel) => rel.relation_name.trim() === relation
        );
        const isCountryValid = countries.some(
          (ctry) => ctry.country_name.trim() === patient_countries
        );

        if (!isDepartmentValid || !isRelationValid || !isCountryValid) {
          // Add row number and specific field errors to the errors array
          let rowErrors = { row: x + 1 };
          if (!isDepartmentValid) rowErrors.patient_department = department;
          if (!isRelationValid) rowErrors.relation = relation;
          if (!isCountryValid) rowErrors.patient_country = patient_countries;
          errors.push(rowErrors);
        }

        // Check if 'patient_mobile' or 'patient_email' is present
        if (currentEntry.patient_mobile || currentEntry.patient_email) {
          hasValidContact = true;

          // Validate if 'patient_mobile' starts with a '+'
          if (
            currentEntry.patient_mobile &&
            !currentEntry.patient_mobile.startsWith("+")
          ) {
            hasInvalidMobile = true;
            continue; // Skip this entry as it has an invalid mobile number
          }

          let patient_id;
          const key = `${currentEntry.patient_mobile}-${currentEntry.patient_email}-${relation}`;
          if (patientIdMap.has(key)) {
            patient_id = patientIdMap.get(key);
          } else {
            patient_id = generatePatientId();
          }

          const newUser = {
            unique_id:
              "IMW-" +
              String(Math.floor(Math.random() * 100000)).padStart(5, "0"),
            patient_name: currentEntry.patient_name || "",
            patient_department: department,
            patient_gender: currentEntry.patient_gender || "",
            patient_age: currentEntry.patient_age || "",
            patient_month: currentEntry.patient_month || "",
            contact_person_name: currentEntry.contact_person_name || "",
            contact_person_mobile: currentEntry.contact_person_mobile || "",
            patient_country: currentEntry.patient_country || "",
            patient_mobile: currentEntry.patient_mobile || "",
            patient_email: currentEntry.patient_email || "",
            assign_to: currentEntry.assign_to || "",
            patient_dob: currentEntry.patient_dob || "",
            patient_status: currentEntry.patient_status || "",
            patient_address: currentEntry.patient_address || "",
            patient_passport_number: currentEntry.patient_passport_number || "",
            patient_weight: currentEntry.patient_weight || "",
            patient_height: currentEntry.patient_height || "",
            patient_passport_photo: currentEntry.patient_passport_photo || [],
            patient_visa_number: currentEntry.patient_visa_number || "",
            patient_visa_photo: currentEntry.patient_visa_photo || [],
            patient_upload_photo: currentEntry.patient_upload_photo || [],
            assistant_comment: currentEntry.assistant_comment || [],
            assigned_history: currentEntry.assigned_history || [],
            relation: relation,

            videoLink: currentEntry.videoLink || "",
          };

          // Check for duplicate data against all existing userData entries
          const isDuplicate = allExistingData.some((existingFile) =>
            existingFile.userData.some(
              (existingUser) =>
                (existingUser.patient_mobile === newUser.patient_mobile ||
                  existingUser.patient_email === newUser.patient_email) &&
                existingUser.patient_department ===
                newUser.patient_department &&
                existingUser.relation === newUser.relation
            )
          );

          // If not a duplicate, push to userData
          if (!isDuplicate) {
            userData.push(newUser);
          } else {
            if (currentEntry.patient_mobile) {
              mobileDuplicates++;
            }
            if (currentEntry.patient_email) {
              emailDuplicates++;
            }
          }

          // Check and store duplicates for both mobile and email
          if (currentEntry.patient_mobile) {
            if (mobileDuplicateCheck[currentEntry.patient_mobile]) {
              mobileDuplicateCheck[currentEntry.patient_mobile]++;
            } else {
              mobileDuplicateCheck[currentEntry.patient_mobile] = 1;
            }
          }
          if (currentEntry.patient_email) {
            if (emailDuplicateCheck[currentEntry.patient_email]) {
              emailDuplicateCheck[currentEntry.patient_email]++;
            } else {
              emailDuplicateCheck[currentEntry.patient_email] = 1;
            }
          }
        }
      }

      if (errors.length > 0) {
        return res
          .status(400)
          .send(
            `Mismatch in 'patient_department', 'relation', or 'patient_country' spelling at row(s): ${errors
              .map((ele) => ele.row)
              .join(", ")}.`
          );
      }

      // If no valid contacts were found, return a 400 error
      if (!hasValidContact) {
        return res
          .status(400)
          .send(
            "Uploaded file must contain at least one 'patient_mobile' or 'patient_email'."
          );
      }

      // If some mobile numbers are invalid (without '+'), return an error
      if (hasInvalidMobile) {
        return res
          .status(400)
          .send(
            "Some 'patient_mobile' numbers are invalid. All mobile numbers must start with '+'."
          );
      }

      // Calculate actual duplicate leads
      mobileDuplicates = Object.values(mobileDuplicateCheck).reduce(
        (acc, val) => acc + (val > 1 ? val - 1 : 0),
        0
      );
      emailDuplicates = Object.values(emailDuplicateCheck).reduce(
        (acc, val) => acc + (val > 1 ? val - 1 : 0),
        0
      );

      // Check if all the new user data is already in the database
      const isAllDuplicate = userData.every((newUser) =>
        allExistingData.some((existingFile) =>
          existingFile.userData.some(
            (existingUser) =>
              (existingUser.patient_mobile === newUser.patient_mobile ||
                existingUser.patient_email === newUser.patient_email) &&
              existingUser.patient_department === newUser.patient_department &&
              existingUser.relation === newUser.relation
          )
        )
      );

      if (isAllDuplicate) {
        return res
          .status(400)
          .send(
            "All data in the uploaded file already exists in the database."
          );
      }

      // Determine whether to update or insert data
      let existingFile = allExistingData.find(
        (ele) => ele.file_name === originalFileName
      );

      if (existingFile) {
        // Initialize an array for new entries
        let newUserData = [];

        for (const newUser of userData) {
          const match = existingFile.userData.find(
            (existingUser) =>
              (existingUser.patient_mobile === newUser.patient_mobile ||
                existingUser.patient_email === newUser.patient_email) &&
              existingUser.patient_department === newUser.patient_department &&
              existingUser.relation === newUser.relation
          );

          // If no match found, add to newUserData
          if (!match) {
            newUserData.push(newUser);
          }
        }

        freshLeads =
          newUserData.length - Math.max(mobileDuplicates, emailDuplicates);

        // If there are new entries, push them to the existing user data
        if (newUserData.length > 0) {
          await User.updateOne(
            { file_name: originalFileName },
            { $push: { userData: { $each: newUserData } } }
          );
          return res.status(200).send({
            message: `File uploaded successfully. ${freshLeads}/${totalLeads} data added to the IMWCRM.`,
          });
        } else {
          return res
            .status(400)
            .send(
              "Data matches with existing records. Data cannot be imported."
            );
        }
      } else {
        freshLeads =
          userData.length - Math.max(mobileDuplicates, emailDuplicates);

        await User.create({
          file_id,
          file_name: originalFileName,
          date: new Date(),
          userData,
        });

        return res.status(200).send({
          message: `File uploaded successfully. ${freshLeads}/${totalLeads} data added to the IMWCRM.`,
        });
      }
    } catch (error) {
      console.error(error);
      res.status(500).send("Internal server error");
    }
  }
);

//REST Api's for users:-
app.get("/users", authenticateToken, authorizeToken, async function (req, res) {
  try {
    const { users } = await mongoDB();

    // Reverse the userDatas array
    const reversedUsers = users.reverse();

    // Filter out users with no userData
    const filteredUsers = reversedUsers.filter(
      (ele) => ele.userData.length > 0
    );

    const responseData = filteredUsers.map((ele) => {
      // Maps to store counts of duplicate mobile and email
      const duplicatesMobile = new Map();
      const duplicatesEmail = new Map();

      // Count duplicate mobile numbers
      ele.userData.forEach((user) => {
        if (user.patient_mobile) {
          duplicatesMobile.set(
            user.patient_mobile,
            (duplicatesMobile.get(user.patient_mobile) || 0) + 1
          );
        }
        if (user.patient_email) {
          duplicatesEmail.set(
            user.patient_email,
            (duplicatesEmail.get(user.patient_email) || 0) + 1
          );
        }
      });

      // Calculate duplicate counts
      const mobileDuplicateCount = Array.from(duplicatesMobile.values()).reduce(
        (acc, count) => acc + (count > 1 ? count - 1 : 0),
        0
      );
      const emailDuplicateCount = Array.from(duplicatesEmail.values()).reduce(
        (acc, count) => acc + (count > 1 ? count - 1 : 0),
        0
      );

      const highestDuplicateCount = Math.max(
        mobileDuplicateCount,
        emailDuplicateCount
      );

      return {
        id: ele._id,
        file_name: ele.file_name,
        date: ele.date,
        total_count: ele.userData.length,
        duplicate_count: highestDuplicateCount,
      };
    });

    res.send(responseData);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

//GET file elements by their unique id:-
const ObjectId = require("mongodb").ObjectId;
app.get(
  "/import_patient/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      let frontendId = req.params.id;
      const { users } = await mongoDB();

      // Find the user in MongoDB whose _id matches the frontend ID
      let userFile = users.find((user) =>
        user._id.equals(new ObjectId(frontendId))
      );

      if (userFile) {
        res.status(200).json({
          success: true,
          fileElements: userFile.userData,
          users: users,
        });
      } else {
        res.status(404).json({ success: false, message: "User not found" });
      }
    } catch (error) {
      console.error("Error:", error);
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/importFileData",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const { users } = await mongoDB();
      res.status(200).json(users);
    } catch (error) {
      console.error("Error:", error);
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
// PUT endpoint to update patient data
app.put(
  "/patientEdit/:unique_id/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const unique_id = req.params.unique_id;
      const id = req.params.id;
      const body = req.body;

      // Find the user in MongoDB whose _id matches the frontend ID
      const patientData = await User.findOne({ _id: new ObjectId(id) });

      if (!patientData) {
        return res
          .status(400)
          .json({ success: false, message: "No patient found" });
      }

      // Find the index of the userData item with the matching unique_id
      const index = patientData.userData.findIndex(
        (user) => user.unique_id === unique_id
      );

      if (index === -1) {
        return res.status(400).json({
          success: false,
          message: "User data with provided unique_id not found",
        });
      }

      // Update the specific user data in the array
      patientData.userData[index] = { ...patientData.userData[index], ...body };

      // Save the updated user document
      await patientData.save();

      // Sending success response
      res
        .status(200)
        .json({ success: true, message: "Patient Data Updated Successfully" });
    } catch (error) {
      console.error("Error:", error);
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//........................................................ PATIENTS Starts ..................................................................................
app.get(
  "/patient_list",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const patients = await Patient.find();
      // Group patients by patient_id
      const groupedPatients = patients.reduce((acc, patient) => {
        if (!acc[patient.patient_id]) {
          acc[patient.patient_id] = [];
        }
        acc[patient.patient_id].push(patient);
        return acc;
      }, {});

      // Convert the grouped object back to an array, starting from the last elements
      const sortedPatients = Object.values(groupedPatients).flat().reverse();

      res.status(200).json({ success: true, patientlist: sortedPatients });
    } catch (error) {
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
// POST patient:
app.post(
  "/patient",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      let body = req.body;

      // Helper function to generate a 6-character alphanumeric patient_id with exactly 3 numbers and 3 alphabets
      function generatePatientId() {
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        const nums = "0123456789";
        let result = "PRN-";
        for (let i = 0; i < 3; i++) {
          result += chars.charAt(Math.floor(Math.random() * chars.length));
          result += nums.charAt(Math.floor(Math.random() * nums.length));
        }
        return result;
      }
      const patient_id = generatePatientId();

      const generateId = () => {
        return (
          "IMW-" + String(Math.floor(Math.random() * 100000)).padStart(5, "0")
        );
      };
      const unique = generateId();

      const patientData = await Patient.create({
        patient_id: patient_id,
        unique_id: unique,
        patient_name: body.patient_name || "",
        patient_department: body.patient_department || "",
        patient_gender: body.patient_gender || "",
        patient_age: body.patient_age || "",
        contact_person_name: body.contact_person_name || "",
        contact_person_mobile: body.contact_person_mobile || "",
        patient_country: body.patient_country || "",
        patient_mobile: body.patient_mobile || "",
        patient_email: body.patient_email || "",
        assign_to: body.assign_to || "",
        patient_dob: body.patient_dob || "",
        patient_status: body.patient_status || "",
        patient_address: body.patient_address || "",
        patient_passport_number: body.patient_passport_number || "",
        patient_passport_photo: body.patient_passport_photo || [],
        patient_visa_number: body.patient_visa_number || "",
        patient_visa_photo: body.patient_visa_photo || [],
        patient_upload_photo: body.patient_upload_photo || [],
        assistant_comment: body.assistant_comment || [],
        assigned_history: body.assigned_history || [],
        patient_weight: body.patient_weight || "",
        patient_height: body.patient_height || "",
        patient_month: body.patient_month || "",
        relation: body.relation || "Self",
        referredBy: body.referredBy || "IMW",
        status_date: body.status_date || "",

        videoLink: body.videoLink || "",
      });

      // Conditionally setting the success message
      const successMessage = body.assign_to
        ? `Patient Data Added Successfully and Assigned To: ${body.assign_to}`
        : "Patient Data Added Successfully!";

      res.status(200).json({
        success: true,
        message: successMessage,
        patient_id: patientData.patient_id,
      });
    } catch (error) {
      console.log(error);
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

app.post(
  "/addPatient",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const data = req.body;
      const currentDate = new Date();

      // Step 1: check if patient already exists with same mobile
      const existingPatients = await Patient.find({
        patient_mobile: data.patient_mobile,
      });

      let patient_id;
      let unique_id = generateId();

      if (existingPatients.length > 0) {
        // --- Rule 1: Same mobile, department, and relation => Duplicate Not Allowed ---
        const exactMatch = existingPatients.find(
          (p) =>
            p.patient_department === data.patient_department &&
            p.relation === data.relation
        );

        if (exactMatch) {
          return res.status(400).json({
            success: false,
            message:
              "Duplicate patient not allowed (same mobile, department, relation).",
          });
        }

        // --- Rule 2: Same mobile + same relation but different department => same patient_id ---
        const sameRelation = existingPatients.find(
          (p) => p.relation === data.relation
        );

        if (sameRelation) {
          patient_id = sameRelation.patient_id; // reuse old patient_id
          unique_id = generateId(); // but new unique_id
        } else {
          // --- Rule 3: Same mobile + same department but different relation => new patient_id ---
          patient_id = generatePatientId();
        }
      } else {
        // First time patient => fresh patient_id
        patient_id = generatePatientId();
      }

      // Step 2: Create new patient record
      const newPatient = await Patient.create({
        patient_id,
        unique_id,
        patient_name: data.patient_name || "",
        patient_department: data.patient_department || "",
        patient_gender: data.patient_gender || "",
        patient_age: data.patient_age || "",
        contact_person_name: data.contact_person_name || "",
        contact_person_mobile: data.contact_person_mobile || "",
        patient_country: data.patient_country || "",
        patient_mobile: data.patient_mobile || "",
        patient_email: data.patient_email || "",
        assign_to: data.assign_to || "",
        patient_dob: data.patient_dob || "",
        patient_status: data.patient_status || "",
        patient_address: data.patient_address || "",
        patient_passport_number: data.patient_passport_number || "",
        patient_passport_photo: data.patient_passport_photo || [],
        patient_visa_number: data.patient_visa_number || "",
        patient_visa_photo: data.patient_visa_photo || [],
        patient_upload_photo: data.patient_upload_photo || [],
        assistant_comment: data.assistant_comment || [],
        assigned_history: data.assigned_history || [],
        patient_weight: data.patient_weight || "",
        patient_height: data.patient_height || "",
        patient_month: data.patient_month || "",
        relation: data.relation || "Self",
        fromDate: currentDate,
        referredBy: data.referredBy || "IMW",
        status_date: data.status_date || "",
        videoLink: data.videoLink || "",
      });

      // Step 3: Save assignment if assign_to exists
      if (data.assign_to) {
        const newAssignedPatient = new You_Assigned({
          ...newPatient.toObject(),
          assigned_person_email: data.assigned_person_email,
          fromDate: currentDate,
        });

        await newAssignedPatient.save();

        const newNotifications = new Notification({
          notification_id: unique_id,
          title: "IMW CRM Patient Assigned",
          description: `This is to inform you that 1 patient has been assigned to ${data.assign_to || ""
            } by ${data.name}.`,
          generatedBy: data.generatedBy,
          assign_to: data.assign_to,
          textColor: "danger",
          date: new Date(),
        });

        await newNotifications.save();
      }

      return res.status(201).json({
        success: true,
        message: "Patient added successfully",
        patient: newPatient,
      });
    } catch (err) {
      console.error("Error adding patient:", err);
      res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  }
);

// Helper functions
function generatePatientId() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const nums = "0123456789";
  let result = "PRN-";
  for (let i = 0; i < 3; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
    result += nums.charAt(Math.floor(Math.random() * nums.length));
  }
  return result;
}

function generateId() {
  return (
    "IMW-" + String(Math.floor(Math.random() * 100000)).padStart(5, "0")
  );
}


app.post(
  "/patientList",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      // Ensure body is always an array
      const body = Array.isArray(req.body) ? req.body : [req.body];
      if (body.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Empty Data: No Unique Data found. All are Duplicate Data.",
        });
      }

      // Helper function to generate patient_id
      function generatePatientId() {
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        const nums = "0123456789";
        let result = "PRN-";
        for (let i = 0; i < 3; i++) {
          result += chars.charAt(Math.floor(Math.random() * chars.length));
          result += nums.charAt(Math.floor(Math.random() * nums.length));
        }
        return result;
      }

      const generateId = () => {
        return (
          "IMW-" + String(Math.floor(Math.random() * 100000)).padStart(5, "0")
        );
      };
      const unique = generateId();

      // Fetch existing patients
      const allPatients = await Patient.find();

      // Arrays to hold processing results
      const createdPatients = [];
      const matchingData = [];
      const currentDate = new Date();

      // Loop through new patients
      for (const data of body) {
        let patient_id;

        // --- Duplicate Check ---
        let existingPatient = null;

        // Check mobile only if it's not empty
        if (data.patient_mobile && data.patient_mobile.trim() !== "") {
          existingPatient = allPatients.find(
            (patient) =>
              patient.patient_mobile === data.patient_mobile &&
              patient.relation === data.relation
          );
        }

        // Check email only if it's not empty
        if (
          !existingPatient &&
          data.patient_email &&
          data.patient_email.trim() !== ""
        ) {
          existingPatient = allPatients.find(
            (patient) =>
              patient.patient_email === data.patient_email &&
              patient.relation === data.relation
          );
        }

        if (existingPatient) {
          patient_id = existingPatient.patient_id;
          matchingData.push(data); // Already exists
          continue; // Skip creation
        } else {
          patient_id = generatePatientId(); // Always new
        }

        // --- Create Patient ---
        const newPatient = await Patient.create({
          patient_id,
          unique_id: data.unique_id ? data.unique_id : unique,
          patient_name: data.patient_name || "",
          patient_department: data.patient_department || "",
          patient_gender: data.patient_gender || "",
          patient_age: data.patient_age || "",
          contact_person_name: data.contact_person_name || "",
          contact_person_mobile: data.contact_person_mobile || "",
          patient_country: data.patient_country || "",
          patient_mobile: data.patient_mobile || "",
          patient_email: data.patient_email || "",
          assign_to: data.assign_to || "",
          patient_dob: data.patient_dob || "",
          patient_status: data.patient_status || "",
          patient_address: data.patient_address || "",
          patient_passport_number: data.patient_passport_number || "",
          patient_passport_photo: data.patient_passport_photo || [],
          patient_visa_number: data.patient_visa_number || "",
          patient_visa_photo: data.patient_visa_photo || [],
          patient_upload_photo: data.patient_upload_photo || [],
          assistant_comment: data.assistant_comment || [],
          assigned_history: data.assigned_history || [],
          patient_weight: data.patient_weight || "",
          patient_height: data.patient_height || "",
          patient_month: data.patient_month || "",
          relation: data.relation || "Self",
          fromDate: currentDate || "",
          referredBy: data.referredBy || "IMW",
          status_date: data.status_date || "",
          videoLink: data.videoLink || "",
        });

        createdPatients.push(newPatient);

        // --- Assign Patient ---
        if (data.assign_to) {
          const newAssignedPatient = new You_Assigned({
            patient_id,
            unique_id: data.unique_id ? data.unique_id : unique,
            patient_name: data.patient_name || "",
            patient_department: data.patient_department || "",
            patient_gender: data.patient_gender || "",
            patient_age: data.patient_age || "",
            contact_person_name: data.contact_person_name || "",
            contact_person_mobile: data.contact_person_mobile || "",
            patient_country: data.patient_country || "",
            patient_mobile: data.patient_mobile || "",
            patient_email: data.patient_email || "",
            assign_to: data.assign_to || "",
            patient_dob: data.patient_dob || "",
            patient_status: data.patient_status || "",
            patient_address: data.patient_address || "",
            patient_passport_number: data.patient_passport_number || "",
            patient_passport_photo: data.patient_passport_photo || [],
            patient_visa_number: data.patient_visa_number || "",
            patient_visa_photo: data.patient_visa_photo || [],
            patient_upload_photo: data.patient_upload_photo || [],
            assistant_comment: data.assistant_comment || [],
            assigned_history: data.assigned_history || [],
            patient_weight: data.patient_weight || "",
            patient_height: data.patient_height || "",
            patient_month: data.patient_month || "",
            relation: data.relation || "Self",
            referredBy: data.referredBy || "IMW",
            assigned_person_email: data.assigned_person_email,
            status_date: data.status_date || "",
            fromDate: currentDate,
            videoLink: data.videoLink || "",
          });
          await newAssignedPatient.save().catch((err) => {
            console.error("Error saving assigned patient:", err);
          });

          const newNotifications = new Notification({
            notification_id: unique,
            title: "IMW CRM Patient Assigned",
            description: `This is to inform you that 1 patient has been assigned to ${data.assign_to || ""
              } by ${data.name}.`,
            generatedBy: data.generatedBy,
            assign_to: data.assign_to,
            textColor: "danger",
            date: new Date(),
          });
          await newNotifications.save();
        }
      }

      // --- Response ---
      if (createdPatients.length > 0) {
        return res.status(200).json({
          success: true,
          message: `${createdPatients.length} Patient(s) Published Successfully.`,
          patients: createdPatients.map((patient) => ({
            unique_id: patient.unique_id,
            patient_id: patient.patient_id,
            patient_name: patient.patient_name,
          })),
        });
      } else {
        return res.status(400).json({
          success: false,
          message:
            "All data matches with existing records. No new entries added.",
        });
      }
    } catch (error) {
      console.error("Error in /patientList:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
    }
  }
);

// app.post("/patientList", authenticateToken, authorizeToken, async function (req, res) {
//   try {
//     const body = req.body;
//     if (body.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: "Empty Data: No Unique Data found All are Duplicate Data."
//       });
//     }

//     // Helper function to generate a 6-character alphanumeric patient_id with exactly 3 numbers and 3 alphabets
//     function generatePatientId() {
//       const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
//       const nums = '0123456789';
//       let result = 'PRN-';
//       for (let i = 0; i < 3; i++) {
//         result += chars.charAt(Math.floor(Math.random() * chars.length));
//         result += nums.charAt(Math.floor(Math.random() * nums.length));
//       }
//       return result;
//     }

//     const generateId = () => {
//       return 'IMW-' + String(Math.floor(Math.random() * 100000)).padStart(5, '0');
//     };
//     const unique = generateId();

//     // Fetch all existing patient records
//     const allPatients = await Patient.find();

//     // Create a map to store patient_id based on the given conditions
//     const patientIdMap = new Map();

//     allPatients.forEach(patient => {
//       const key = `${patient.patient_mobile}-${patient.patient_email}-${patient.relation}-${patient.patient_department}`;
//       // Add the patient record to the map
//       patientIdMap.set(key, {
//         patient_id: patient.patient_id,
//         patient_department: patient.patient_department
//       });
//     });

//     // Arrays to hold the created and matched patient records
//     const createdPatients = [];
//     const matchingData = [];
//     const nonMatchingData = [];
//     const currentDate = new Date();

//     // Loop through the array of patient data
//     for (const data of body) {
//       const keyByMobileEmailRelation = `${data.patient_mobile}-${data.patient_email}-${data.relation}`;
//       const keyByMobileEmailDepartment = `${data.patient_mobile}-${data.patient_email}-${data.patient_department}`;
//       let patient_id;

//       // Check for matching records
//       const matchByMobileEmailRelation = Array.from(patientIdMap.entries()).find(([key, value]) =>
//         key.startsWith(keyByMobileEmailRelation) && key.includes(data.patient_department)
//       );

//       const matchByMobileEmailDepartment = Array.from(patientIdMap.entries()).find(([key, value]) =>
//         key.startsWith(keyByMobileEmailDepartment) && !key.includes(data.relation)
//       );

//       // Additional checks for the new condition
//       const matchByMobileDepartmentRelation = allPatients.find(patient =>
//         patient.patient_mobile === data.patient_mobile &&
//         patient.patient_department === data.patient_department &&
//         patient.relation === data.relation
//       );

//       const matchByEmailDepartmentRelation = allPatients.find(patient =>
//         patient.patient_email === data.patient_email &&
//         patient.patient_department === data.patient_department &&
//         patient.relation === data.relation
//       );

//       // If the record matches either of the new conditions
//       if (matchByMobileDepartmentRelation || matchByEmailDepartmentRelation) {
//         matchingData.push(data); // Record matches
//         continue; // Skip adding to createdPatients
//       }

//       // If either patient_mobile or patient_email already exists in the system
//       const existingPatient = allPatients.find(patient =>
//         (patient.patient_mobile === data.patient_mobile || patient.patient_email === data.patient_email) && patient.relation === data.relation
//       );

//       if (existingPatient) {
//         // Use the same patient_id as the existing patient
//         patient_id = existingPatient.patient_id;
//       } else {
//         // If no matches found
//         patient_id = generatePatientId();
//       }

//       // Create each patient record
//       const newPatient = await Patient.create({
//         patient_id: patient_id,
//         unique_id: data.unique_id ? data.unique_id : unique,
//         patient_name: data.patient_name || "",
//         patient_department: data.patient_department || "",
//         patient_gender: data.patient_gender || "",
//         patient_age: data.patient_age || "",
//         contact_person_name: data.contact_person_name || "",
//         contact_person_mobile: data.contact_person_mobile || "",
//         patient_country: data.patient_country || "",
//         patient_mobile: data.patient_mobile || "",
//         patient_email: data.patient_email || "",
//         assign_to: data.assign_to || "",
//         patient_dob: data.patient_dob || "",
//         patient_status: data.patient_status || "",
//         patient_address: data.patient_address || "",
//         patient_passport_number: data.patient_passport_number || "",
//         patient_passport_photo: data.patient_passport_photo || [],
//         patient_visa_number: data.patient_visa_number || "",
//         patient_visa_photo: data.patient_visa_photo || [],
//         patient_upload_photo: data.patient_upload_photo || [],
//         assistant_comment: data.assistant_comment || [],
//         assigned_history: data.assigned_history || [],
//         patient_weight: data.patient_weight || "",
//         patient_height: data.patient_height || "",
//         patient_month: data.patient_month || "",
//         relation: data.relation || "Self",
//         fromDate: currentDate || "",
//         referredBy: data.referredBy || "IMW",
//         status_date: data.status_date || "",

//         videoLink: data.videoLink || "",
//       });

//       createdPatients.push(newPatient);

//       if (data.assign_to) {
//         const newAssignedPatient = new You_Assigned({
//           patient_id: patient_id,
//           unique_id: data.unique_id ? data.unique_id : unique,
//           patient_name: data.patient_name || "",
//           patient_department: data.patient_department || "",
//           patient_gender: data.patient_gender || "",
//           patient_age: data.patient_age || "",
//           contact_person_name: data.contact_person_name || "",
//           contact_person_mobile: data.contact_person_mobile || "",
//           patient_country: data.patient_country || "",
//           patient_mobile: data.patient_mobile || "",
//           patient_email: data.patient_email || "",
//           assign_to: data.assign_to || "",
//           patient_dob: data.patient_dob || "",
//           patient_status: data.patient_status || "",
//           patient_address: data.patient_address || "",
//           patient_passport_number: data.patient_passport_number || "",
//           patient_passport_photo: data.patient_passport_photo || [],
//           patient_visa_number: data.patient_visa_number || "",
//           patient_visa_photo: data.patient_visa_photo || [],
//           patient_upload_photo: data.patient_upload_photo || [],
//           assistant_comment: data.assistant_comment || [],
//           assigned_history: data.assigned_history || [],
//           patient_weight: data.patient_weight || "",
//           patient_height: data.patient_height || "",
//           patient_month: data.patient_month || "",
//           relation: data.relation || "Self",
//           referredBy: data.referredBy || "IMW",
//           assigned_person_email: data.assigned_person_email,
//           status_date: data.status_date || "",
//           fromDate: currentDate,

//           videoLink: data.videoLink || "",
//         });
//         await newAssignedPatient.save().catch(err => {
//           console.error('Error saving assigned patient:', err);
//         });

//         const newNotifications = new Notification({
//           notification_id: unique,
//           title: "IMW CRM Patient Assigned",
//           description: `This is to inform you that 1 Patients have been Assigned to ${data.assign_to || ""} by ${data.name}.`,
//           generatedBy: data.generatedBy,
//           assign_to: data.assign_to,
//           textColor: 'danger',
//           date: new Date(),
//         });
//         await newNotifications.save();
//       }
//     }

//     // Calculate matching and non-matching data
//     const totalData = body.length;
//     const nonMatchingCount = totalData - matchingData.length;

//     // Check if all data matches with existing records
//     if (matchingData.length === totalData) {
//       return res.status(400).json({
//         success: false,
//         message: "Data matches with existing records. Data cannot be published."
//       });
//     }

//     if (createdPatients.length > 0) {
//       res.status(200).json({
//         success: true,
//         message: `${nonMatchingCount} Patient Published Successfully.`,
//         patients: createdPatients.map(patient => ({
//           unique_id: patient.unique_id,
//           patient_id: patient.patient_id,
//           patient_name: patient.patient_name,
//         })),
//       });
//     } else {
//       res.status(400).json({
//         success: false,
//         message: `All data matches with existing records. No new entries added. ${deleteResult.modifiedCount} documents deleted successfully.`
//       });
//     }
//     // }
//   } catch (error) {
//     return res.status(500).json({ success: false, message: "Internal server error" });
//   }
// });
app.put(
  "/patientEdit",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      if (!body.selectedAssignTo) {
        return res.status(400).json({
          success: false,
          message: "Please select a Medical Assistant to whom to Assign.",
        });
      }

      if (!body.selectedRows || !Array.isArray(body.selectedRows)) {
        return res.status(400).json({
          success: false,
          message: "Selected rows should be an array of unique_ids.",
        });
      }

      const updatedPatients = [];
      const notFoundPatients = [];

      // Update each patient individually
      for (const unique_id of body.selectedRows) {
        const patient = await Patient.findOne({
          unique_id: unique_id.unique_id,
        });

        if (patient) {
          // Update patient fields only if they are provided in the request, else keep existing values
          patient.patient_name =
            unique_id.patient_name || patient.patient_name || "";
          patient.patient_department =
            unique_id.patient_department || patient.patient_department || "";
          patient.patient_gender =
            unique_id.patient_gender || patient.patient_gender || "";
          patient.patient_age =
            unique_id.patient_age || patient.patient_age || "";
          patient.patient_month =
            unique_id.patient_month || patient.patient_month || "";
          patient.contact_person_name =
            unique_id.contact_person_name || patient.contact_person_name || "";
          patient.contact_person_mobile =
            unique_id.contact_person_mobile ||
            patient.contact_person_mobile ||
            "";
          patient.patient_country =
            unique_id.patient_country || patient.patient_country || "";
          patient.patient_mobile =
            unique_id.patient_mobile || patient.patient_mobile || "";
          patient.patient_email =
            unique_id.patient_email || patient.patient_email || "";
          patient.assign_to = body.selectedAssignTo || patient.assign_to || "";
          patient.patient_dob =
            unique_id.patient_dob || patient.patient_dob || "";
          patient.patient_status =
            unique_id.patient_status || patient.patient_status || "";
          patient.patient_address =
            unique_id.patient_address || patient.patient_address || "";
          patient.patient_passport_number =
            unique_id.patient_passport_number ||
            patient.patient_passport_number ||
            "";
          patient.patient_weight =
            unique_id.patient_weight || patient.patient_weight || "";
          patient.patient_height =
            unique_id.patient_height || patient.patient_height || "";
          patient.patient_passport_photo =
            unique_id.patient_passport_photo ||
            patient.patient_passport_photo ||
            [];
          patient.patient_visa_number =
            unique_id.patient_visa_number || patient.patient_visa_number || "";
          patient.patient_visa_photo =
            unique_id.patient_visa_photo || patient.patient_visa_photo || [];
          patient.patient_upload_photo =
            unique_id.patient_upload_photo ||
            patient.patient_upload_photo ||
            [];
          patient.assistant_comment =
            unique_id.assistant_comment || patient.assistant_comment || [];
          patient.assigned_history =
            unique_id.assigned_history || patient.assigned_history || [];
          patient.relation = unique_id.relation || patient.relation || "";
          patient.fromDate = unique_id.fromDate || patient.fromDate || "";
          patient.referredBy = unique_id.referredBy || patient.referredBy || "";
          patient.status_date =
            unique_id.status_date || patient.status_date || "";

          patient.videoLink = unique_id.videoLink || patient.videoLink || "";

          await patient.save();
          updatedPatients.push(unique_id);

          // Check if assigned_person_email exists
          if (body.assigned_person_email) {
            const newAssignedPatient = new You_Assigned({
              unique_id: patient.unique_id,
              patient_id: patient.patient_id,
              patient_name: patient.patient_name,
              patient_gender: patient.patient_gender,
              patient_mobile: patient.patient_mobile,
              patient_email: patient.patient_email,
              patient_age: patient.patient_age,
              patient_month: patient.patient_month,
              patient_dob: patient.patient_dob,
              patient_country: patient.patient_country,
              patient_status: patient.patient_status,
              patient_department: patient.patient_department,
              assign_to: patient.assign_to,
              contact_person_name: patient.contact_person_name,
              contact_person_mobile: patient.contact_person_mobile,
              patient_address: patient.patient_address,
              patient_weight: patient.patient_weight,
              patient_height: patient.patient_height,
              patient_passport_number: patient.patient_passport_number,
              patient_visa_number: patient.patient_visa_number,
              assigned_history: patient.assigned_history,
              assistant_comment: patient.assistant_comment,
              relation: patient.relation,
              referredBy: patient.referredBy,
              patient_passport_photo: patient.patient_passport_photo,
              patient_visa_photo: patient.patient_visa_photo,
              assigned_person_email: body.assigned_person_email, // Ensure assigned_person_email is included
              fromDate: unique_id.fromDate, // Ensure fromDate is included

              videoLink: patient.videoLink,
            });

            await newAssignedPatient.save();
          }
        } else {
          notFoundPatients.push(unique_id);
          // Helper function to generate a 6-character alphanumeric patient_id with exactly 3 numbers and 3 alphabets
          function generatePatientId() {
            const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
            const nums = "0123456789";
            let result = "PRN-";
            for (let i = 0; i < 3; i++) {
              result += chars.charAt(Math.floor(Math.random() * chars.length));
              result += nums.charAt(Math.floor(Math.random() * nums.length));
            }
            return result;
          }
          const patient_id = generatePatientId();

          const generateId = () => {
            return (
              "IMW-" +
              String(Math.floor(Math.random() * 100000)).padStart(5, "0")
            );
          };
          const unique = generateId();
          // Creating a new patient record
          const newPatient = new Patient({
            ...unique_id,
            patient_id: patient_id,
            unique_id: unique,
            assign_to: body.selectedAssignTo,
            fromDate: unique_id.fromDate,
            // Add additional fields as needed
          });
          await newPatient.save();

          if (body.assigned_person_email) {
            const newAssignedPatient = new You_Assigned({
              ...unique_id,
              patient_id: patient_id,
              unique_id: unique,
              assigned_person_email: body.assigned_person_email,
              assign_to: body.selectedAssignTo,
              fromDate: unique_id.fromDate,
              // Add additional fields as needed
            });
            await newAssignedPatient.save();
          }
        }
      }

      // Generate a notification only if selectedAssignTo is truthy
      if (body.selectedAssignTo) {
        const generateIds = () => {
          return (
            "IMW-" + String(Math.floor(Math.random() * 100000)).padStart(5, "0")
          );
        };
        const newNotificationsId = generateIds();
        const newNotifications = new Notification({
          notification_id: newNotificationsId,
          title: "IMW CRM Patient Assigned",
          description: `This is to inform you that ${updatedPatients.length} Patients have been Assigned to ${body.selectedAssignTo} by ${body.name}.`,
          generatedBy: body.generatedBy,
          assign_to: body.selectedAssignTo,
          textColor: "danger",
          date: new Date(),
        });
        await newNotifications.save();
      }

      // Sending success response
      res.status(200).json({
        success: true,
        message: `${body.selectedAssignTo} has been assigned (${updatedPatients.length}) patient`,
        notFoundPatients: notFoundPatients,
      });
    } catch (error) {
      console.error("Error:", error);
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

// File Saving Location Starts ***********************************************************************************
const storage5 = multer.memoryStorage(); // Store files in memory
const upload5 = multer({ storage5 });

// File Saving Location Ends *************************************************************************************
const storage4 = multer.memoryStorage();

const upload4 = multer({ storage: storage4 }).fields([
  { name: "patient_passport_photo", maxCount: 10 },
  { name: "patient_visa_photo", maxCount: 10 },
]);

app.put(
  "/patientEditById/:id",
  authenticateToken,
  authorizeToken,
  upload4,
  async function (req, res) {
    try {
      const id = req.params.id;
      const body = req.body;
      const files = req.files;

      const patient = await Patient.findOne({ unique_id: id });

      if (!patient) {
        return res.status(400).json({
          success: false,
          message: "No Patient Found",
        });
      }
      // ✅ Check mobile number duplication only if user has changed it
      if (body.patient_mobile && body.patient_mobile !== patient.patient_mobile) {
        const existingPatient = await Patient.findOne({
          patient_mobile: body.patient_mobile,
          unique_id: { $ne: id }, // exclude current patient
        });

        if (existingPatient) {
          return res.status(400).json({
            success: false,
            message: "Mobile number already exists",
          });
        }
      }

      const updateFields = {};

      // // Construct folder paths
      const folderName = `${body.patient_id}-${body.patient_name}-${body.patient_department}-${body.patient_country}`;

      const uploadAndSave = async (
        fieldName,
        fileBuffer,
        originalName,
        mimetype,
        folderName
      ) => {
        const extension = path.extname(originalName); // e.g., '.jpg'
        const baseName = path.basename(originalName, extension); // e.g., 'passport'
        const fileName = `${baseName}-${Date.now()}${extension}`; // e.g., 'passport-1716147025013.jpg'

        // Upload to Google Drive
        const driveFolderId = await createFolderIfNotExists(
          folderName,
          FOLDER_ID
        );
        const patientSubfolderId = await createFolderIfNotExists(
          "patient",
          driveFolderId
        );
        const fileId = await uploadBufferToDrive(
          fileBuffer,
          fileName,
          patientSubfolderId
        );

        return {
          url: `https://drive.google.com/file/d/${fileId}`,
          type: mimetype,
          filename: originalName,
        };
      };

      if (files) {
        if (files["patient_passport_photo"]?.length > 0) {
          const file = files["patient_passport_photo"][0];
          const fileData = await uploadAndSave(
            "patient_passport_photo",
            file.buffer,
            file.originalname,
            file.mimetype,
            folderName
          );
          updateFields["patient_passport_photo"] = [fileData];
        }

        if (files["patient_visa_photo"]?.length > 0) {
          const file = files["patient_visa_photo"][0];
          const fileData = await uploadAndSave(
            "patient_visa_photo",
            file.buffer,
            file.originalname,
            file.mimetype,
            folderName
          );
          updateFields["patient_visa_photo"] = [fileData];
        }
      }

      await Patient.updateOne(
        { unique_id: id },
        {
          $set: {
            patient_status: body.patient_status || patient.patient_status,
            patient_name: body.patient_name || patient.patient_name,
            patient_gender: body.patient_gender || patient.patient_gender,
            patient_mobile: body.patient_mobile || patient.patient_mobile,
            patient_email: body.patient_email || patient.patient_email,
            patient_age: body.patient_age || patient.patient_age,
            patient_month: body.patient_month || patient.patient_month,
            patient_dob: body.patient_dob || patient.patient_dob,
            patient_country: body.patient_country || patient.patient_country,
            patient_department:
              body.patient_department || patient.patient_department,
            assign_to: body.assign_to || patient.assign_to,
            contact_person_name:
              body.contact_person_name || patient.contact_person_name,
            contact_person_mobile:
              body.contact_person_mobile || patient.contact_person_mobile,
            patient_address: body.patient_address || patient.patient_address,
            patient_weight: body.patient_weight || patient.patient_weight,
            patient_height: body.patient_height || patient.patient_height,
            // patient_passport_number:
            //   body.patient_passport_number || patient.patient_passport_number,
            // patient_visa_number:
            //   body.patient_visa_number || patient.patient_visa_number,
            assigned_history: body.assigned_history || patient.assigned_history,
            assistant_comment:
              body.assistant_comment || patient.assistant_comment,
            relation: body.relation || patient.relation,
            referredBy: body.referredBy || patient.referredBy,
            status_date: body.status_date || patient.status_date,

            fromDate:
              body.assign_to !== patient.assign_to
                ? body.fromDate || patient.fromDate
                : patient.fromDate,

            // patient_passport_photo:
            //   updateFields.patient_passport_photo ||
            //   patient.patient_passport_photo,
            // patient_visa_photo:
            //   updateFields.patient_visa_photo || patient.patient_visa_photo,
            // agar radiobox "No" hai to photo empty array
            // agar radiobox "No" hai to passport details null/empty
            patient_passport_number:
              body.passport_check === "No"
                ? ""
                : (body.patient_passport_number || patient.patient_passport_number),

            patient_visa_number:
              body.visa_check === "No"
                ? ""
                : (body.patient_visa_number || patient.patient_visa_number),

            patient_passport_photo:
              body.passport_check === "No"
                ? []
                : (updateFields.patient_passport_photo || patient.patient_passport_photo),

            patient_visa_photo:
              body.visa_check === "No"
                ? []
                : (updateFields.patient_visa_photo || patient.patient_visa_photo),

            videoLink: body.videoLink || patient.videoLink,
          },
        }
      );

      res.status(200).json({
        success: true,
        message: "Patient Data Updated Successfully",
      });
    } catch (error) {
      console.error("Error:", error);
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

// // // Next Version me add krna hai
// app.put(
//   "/patientEditById/:id",
//   authenticateToken,
//   authorizeToken,
//   upload4,
//   async function (req, res) {
//     try {
//       const id = req.params.id;
//       const body = req.body;
//       const files = req.files;

//       // 1️⃣ Find patient by unique_id
//       const patient = await Patient.findOne({ unique_id: id });

//       if (!patient) {
//         return res.status(400).json({
//           success: false,
//           message: "No Patient Found",
//         });
//       }

//       // 2️⃣ Check duplicate department if department is being updated
//       if (body.patient_department) {
//         const duplicateDept = await Patient.findOne({
//           patient_id: patient.patient_id,
//           patient_department: body.patient_department,
//           unique_id: { $ne: id }, // exclude current record
//         });

//         if (duplicateDept) {
//           return res.status(400).json({
//             success: false,
//             message: "Department already exists for this Patient ID",
//           });
//         }
//       }

//       // 3️⃣ Build updateFields dynamically
//       const updateFields = {};
//       const allowedFields = [
//         "patient_status",
//         "patient_name",
//         "patient_gender",
//         "patient_mobile",
//         "patient_email",
//         "patient_age",
//         "patient_month",
//         "patient_dob",
//         "patient_country",
//         "assign_to",
//         "contact_person_name",
//         "contact_person_mobile",
//         "patient_address",
//         "patient_weight",
//         "patient_height",
//         "assigned_history",
//         "assistant_comment",
//         "relation",
//         "referredBy",
//         "status_date",
//         "fromDate",
//         "patient_passport_number",
//         "patient_visa_number",
//         "videoLink",
//       ];

//       allowedFields.forEach((field) => {
//         if (body[field] !== undefined) {
//           updateFields[field] = body[field];
//         }
//       });

//       // ✅ Special conditions
//       if (body.passport_check === "No") {
//         updateFields.patient_passport_number = "";
//         updateFields.patient_passport_photo = [];
//       }
//       if (body.visa_check === "No") {
//         updateFields.patient_visa_number = "";
//         updateFields.patient_visa_photo = [];
//       }

//       // 4️⃣ File uploads
//       const folderName = `${body.patient_id || patient.patient_id}-${body.patient_name || patient.patient_name}-${body.patient_department || patient.patient_department}-${body.patient_country || patient.patient_country}`;

//       const uploadAndSave = async (
//         fileBuffer,
//         originalName,
//         mimetype,
//         folderName
//       ) => {
//         const extension = path.extname(originalName);
//         const baseName = path.basename(originalName, extension);
//         const fileName = `${baseName}-${Date.now()}${extension}`;
//         const driveFolderId = await createFolderIfNotExists(folderName, FOLDER_ID);
//         const patientSubfolderId = await createFolderIfNotExists("patient", driveFolderId);
//         const fileId = await uploadBufferToDrive(fileBuffer, fileName, patientSubfolderId);

//         return {
//           url: `https://drive.google.com/file/d/${fileId}`,
//           type: mimetype,
//           filename: originalName,
//         };
//       };

//       if (files) {
//         if (files["patient_passport_photo"]?.length > 0) {
//           const file = files["patient_passport_photo"][0];
//           const fileData = await uploadAndSave(
//             file.buffer,
//             file.originalname,
//             file.mimetype,
//             folderName
//           );
//           updateFields["patient_passport_photo"] = [fileData];
//         }

//         if (files["patient_visa_photo"]?.length > 0) {
//           const file = files["patient_visa_photo"][0];
//           const fileData = await uploadAndSave(
//             file.buffer,
//             file.originalname,
//             file.mimetype,
//             folderName
//           );
//           updateFields["patient_visa_photo"] = [fileData];
//         }
//       }

//       // 5️⃣ Update all records with same patient_id (excluding department)
//       const { patient_department, ...commonFields } = updateFields;
//       await Patient.updateMany(
//         { patient_id: patient.patient_id },
//         { $set: commonFields }
//       );

//       // 6️⃣ If department provided, update only current record
//       if (body.patient_department !== undefined) {
//         await Patient.updateOne(
//           { unique_id: id },
//           { $set: { patient_department: body.patient_department } }
//         );
//       }

//       res.status(200).json({
//         success: true,
//         message: "Patient Data Updated Successfully",
//       });
//     } catch (error) {
//       console.error("Error:", error);
//       res.status(500).json({ success: false, message: "Internal server error" });
//     }
//   }
// );

const { PassThrough } = require("stream");

// async function uploadBufferToDrive(buffer, fileName, folderId) {
//   const fileMetadata = {
//     name: fileName,
//     parents: [folderId],
//   };

//   // Convert buffer to stream
//   const stream = new PassThrough();
//   stream.end(buffer);

//   const media = {
//     mimeType: 'application/octet-stream',
//     body: stream,
//   };

//   const response = await drive.files.create({
//     resource: fileMetadata,
//     media,
//     fields: 'id',
//     supportsAllDrives: true, // 🔥 This is critical
//   });

//   // ✅ Set file to be publicly viewable
//   await drive.permissions.create({
//     fileId: response.data.id,
//     requestBody: {
//       role: 'reader',
//       type: 'anyone'
//     },
//     supportsAllDrives: true,
//   });
//   return response.data.id;
// }
async function uploadBufferToDrive(buffer, fileName, folderId) {
  const fileMetadata = {
    name: fileName,
    parents: [folderId],
  };

  const stream = new PassThrough();
  stream.end(buffer);

  const media = {
    mimeType: "application/octet-stream",
    body: stream,
  };

  const response = await drive.files.create({
    resource: fileMetadata,
    media,
    fields: "id",
    supportsAllDrives: true,
  });

  // Try making it public (if allowed)
  try {
    await drive.permissions.create({
      fileId: response.data.id,
      requestBody: {
        role: "reader",
        type: "anyone",
      },
      supportsAllDrives: true,
    });
  } catch (error) {
    console.warn("Permission update failed:", error.message);
    // You could fallback to adding specific users here if needed
  }

  return response.data.id;
}

app.put(
  "/patientEditUploadPhoto/:id",
  authenticateToken,
  authorizeToken,
  upload5.array("patient_upload_photo"),
  async function (req, res) {
    try {
      const id = req.params.id; // Extract id from request parameters
      const body = req.body; // Extract data from request body
      const files = req.files; // Extract uploaded files
      const patient_name = body.patient_name; // Extract patient name from request body
      const patient_id = body.patient_id;
      const patient_department = body.patient_department;
      const patient_country = body.patient_country;

      // Find the patient by unique_id
      const patient = await Patient.findOne({ unique_id: id });

      if (!patient) {
        return res.status(400).json({
          success: false,
          message: "No Patient Found",
        });
      }

      const folderName = `${patient_id}-${patient_name}-${patient_department}-${patient_country}`;
      const driveFolderId = await createFolderIfNotExists(
        folderName,
        FOLDER_ID
      );
      const patientSubfolderId = await createFolderIfNotExists(
        "patient",
        driveFolderId
      );

      const uploadedFileUrls = [];

      if (files && files.length > 0) {
        for (const file of files) {
          const extension = path.extname(file.originalname);
          const baseName = path.basename(file.originalname, extension);
          const fileName = `${baseName}-${Date.now()}${extension}`;

          const fileId = await uploadBufferToDrive(
            file.buffer,
            fileName,
            patientSubfolderId
          );
          const driveUrl = `https://drive.google.com/file/d/${fileId}`;
          uploadedFileUrls.push({
            url: driveUrl,
            type: file.mimetype, // e.g. 'application/pdf', 'image/jpeg'
            filename: file.originalname,
          });
        }
      }

      // Update patient record
      await Patient.updateOne(
        { unique_id: id },
        {
          $set: {
            ...body,
            patient_upload_photo:
              uploadedFileUrls.length > 0
                ? uploadedFileUrls
                : patient.patient_upload_photo,
          },
        }
      );

      // Sending success response
      res.status(200).json({
        success: true,
        message: "Patient Data Updated Successfully",
      });
    } catch (error) {
      console.error("Error:", error);
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/patientList/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const id = req.params.id;
      // Find and delete the document
      const patient = await Patient.findOneAndDelete({ unique_id: id });
      if (!patient) {
        return res.status(400).json({
          success: false,
          message: "Patient Not Found",
          unique_id: patient.unique_id,
        });
      }
      return res
        .status(200)
        .json({ success: true, message: "Patient Deleted Successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

// Assigned By Me Patient's To Others Starts:**********************************************
app.get(
  "/assignedByMe",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const assignedByMe = await You_Assigned.find();
      res.status(200).json(assignedByMe);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
// GET: List all files from a specific folder
app.get("/listFilesFromFolder", async (req, res) => {
  // const folderId = '1J4zmes6e8r-kGf4S4f8EAkUOPehl8X6Z';

  const response = await drive.files.list({
    q: `'${FOLDER_ID}' in parents and trashed = false`,
    fields: "files(id, name, mimeType)",
  });

  const files = response.data.files.map((file) => ({
    id: file.id,
    name: file.name,
    mimeType: file.mimeType,
    downloadUrl: `https://drive.google.com/uc?id=${file.id}&export=download`,
    previewUrl: `https://drive.google.com/file/d/${file.id}/preview`,
  }));

  res.json(files);
});

app.delete(
  "/assignedByMe/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const id = req.params.id;
      // Find and delete the document
      const patient = await You_Assigned.findOneAndDelete({ unique_id: id });
      if (!patient) {
        return res.status(400).json({
          success: false,
          message: "Patient Not Found",
          unique_id: patient.unique_id,
        });
      }
      return res
        .status(200)
        .json({ success: true, message: "Patient Deleted Successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
// Assigned By Me Patient's To Others Ends:************************************************
app.put(
  "/patientIndividual/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const id = req.params.id;
      const body = req.body;
      const { users } = await mongoDB();

      // Update the user data in MongoDB where userData array contains patient_id equal to id
      await User.updateOne(
        { userData: { $elemMatch: { unique_id: id } } },
        { $set: { "userData.$": body } }
      );

      // Sending success response
      res
        .status(200)
        .json({ success: true, message: "Patient data updated successfully" });
    } catch (error) {
      console.error("Error:", error);
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
// DELETE endpoint to update patient data
app.delete(
  "/deletePatient/:unique_id/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const unique_id = req.params.unique_id;
      const id = req.params.id;
      const { users } = await mongoDB();

      // Find the user in MongoDB whose _id matches the frontend ID
      let patientData = users.find((user) => user._id.equals(new ObjectId(id)));

      if (!patientData) {
        return res
          .status(400)
          .send({ success: false, message: "No patient found" });
      }

      // Filter out the userData where unique_id does not match
      const filteredUserData = patientData.userData.filter(
        (data) => data.unique_id !== unique_id
      );

      // If no changes were made, it means no matching unique_id was found
      if (filteredUserData.length === patientData.userData.length) {
        return res.status(400).json({
          success: false,
          message: "No patient with the given unique_id found",
        });
      }

      // Check if filteredUserData is empty and delete the patient record if true
      if (filteredUserData.length === 0) {
        await User.deleteOne({ _id: patientData._id });

        return res.status(200).json({
          success: true,
          message: "Patient data deleted successfully, patient record removed.",
          unique_id: unique_id,
          file_id: patientData.file_id,
          userData: [],
        });
      }

      // Update the user data in MongoDB with the filtered data
      await User.updateOne(
        { _id: patientData._id },
        { $set: { userData: filteredUserData } }
      );

      // Sending success response
      res.status(200).json({
        success: true,
        message: "Patient data deleted successfully",
        unique_id: unique_id,
        file_id: patientData.file_id,
        userData: filteredUserData,
      });
    } catch (error) {
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//GET all patient's list from mongodb:
app.get(
  "/patient_list",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const patients = await Patient.find();
      // Group patients by patient_id
      const groupedPatients = patients.reduce((acc, patient) => {
        if (!acc[patient.patient_id]) {
          acc[patient.patient_id] = [];
        }
        acc[patient.patient_id].push(patient);
        return acc;
      }, {});

      // Convert the grouped object back to an array, starting from the last elements
      const sortedPatients = Object.values(groupedPatients).flat().reverse();

      res.status(200).json({ success: true, patientlist: sortedPatients });
    } catch (error) {
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
// POST patient:
app.post(
  "/patient",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      let body = req.body;

      // Helper function to generate a 6-character alphanumeric patient_id with exactly 3 numbers and 3 alphabets
      function generatePatientId() {
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        const nums = "0123456789";
        let result = "PRN-";
        for (let i = 0; i < 3; i++) {
          result += chars.charAt(Math.floor(Math.random() * chars.length));
          result += nums.charAt(Math.floor(Math.random() * nums.length));
        }
        return result;
      }
      const patient_id = generatePatientId();

      const generateFileId = () => {
        return (
          "CRM-" + String(Math.floor(Math.random() * 100000)).padStart(5, "0")
        );
      };
      const file_id = generateFileId();

      const generateFileId1 = () => {
        return (
          "IMW-" + String(Math.floor(Math.random() * 100000)).padStart(5, "0")
        );
      };
      const unique_id = generateFileId1();

      // Check if the file already exists
      const existingFile = await User.findOne({ file_name: "patientlist.csv" });

      let patientData;
      if (existingFile) {
        // If the file exists, append the new patient data to the existing data
        patientData = {
          patient_id: patient_id,
          unique_id: unique_id,
          patient_name: body.patient_name || "",
          patient_department: body.patient_department || "",
          patient_gender: body.patient_gender || "",
          patient_age: body.patient_age || "",
          contact_person_name: body.contact_person_name || "",
          contact_person_mobile: body.contact_person_mobile || "",
          patient_country: body.patient_country || "",
          patient_mobile: body.patient_mobile || "",
          patient_email: body.patient_email || "",
          assign_to: body.assign_to || "",
          patient_dob: body.patient_dob || "",
          patient_status: body.patient_status || "",
          patient_address: body.patient_address || "",
          patient_passport_number: body.patient_passport_number || "",
          patient_passport_photo: body.patient_passport_photo || [],
          patient_visa_number: body.patient_visa_number || "",
          patient_visa_photo: body.patient_visa_photo || [],
          patient_upload_photo: body.patient_upload_photo || [],
          assistant_comment: currentEntry.assistant_comment || [],
          assigned_history: currentEntry.assigned_history || [],
          // contactCode: body.contactCode || "",
          // mobileCode: body.mobileCode || "",
          patient_weight: body.patient_weight || "",
          patient_height: body.patient_height || "",
          patient_month: body.patient_month || "",
          relation: body.relation || "Self",
          status_date: body.status_date || "",

          videoLink: body.videoLink || "",
        };

        existingFile.userData.push(patientData);

        // Update the existing file with the new patient data
        await existingFile.save();
      } else {
        // If the file doesn't exist, create a new one
        const uniqueFilename = "patientlist.csv";
        patientData = {
          patient_id: patient_id,
          unique_id: unique_id,
          patient_name: body.patient_name || "",
          patient_department: body.patient_department || "",
          patient_gender: body.patient_gender || "",
          patient_age: body.patient_age || "",
          contact_person_name: body.contact_person_name || "",
          contact_person_mobile: body.contact_person_mobile || "",
          patient_country: body.patient_country || "",
          patient_mobile: body.patient_mobile || "",
          patient_email: body.patient_email || "",
          assign_to: body.assign_to || "",
          patient_dob: body.patient_dob || "",
          patient_status: body.patient_status || "",
          patient_address: body.patient_address || "",
          patient_passport_number: body.patient_passport_number || "",
          patient_passport_photo: body.patient_passport_photo || [],
          patient_visa_number: body.patient_visa_number || "",
          patient_visa_photo: body.patient_visa_photo || [],
          patient_upload_photo: body.patient_upload_photo || [],
          assistant_comment: body.assistant_comment || [],
          assigned_history: body.assigned_history || [],
          // contactCode: body.contactCode || "",
          // mobileCode: body.mobileCode || "",
          patient_weight: body.patient_weight || "",
          patient_height: body.patient_height || "",
          patient_month: body.patient_month || "",
          relation: body.relation || "Self",
          status_date: body.status_date || "",

          videoLink: body.videoLink || "",
        };

        // Store the filename and patient data in the database
        await User.insertMany({
          file_id: file_id,
          date: new Date(),
          file_name: uniqueFilename,
          userData: [patientData],
        });
      }

      res.status(200).json({
        success: true,
        message: "Patient data saved successfully!",
        filename: "patientlist.csv",
        patient_id: patientData.patient_id,
      });
    } catch (error) {
      console.log(error);
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
// manage-users users:----------------------------------------------------------------------------------------------------------------------------
app.get(
  "/userData",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const { userDatas } = await mongoDB();

      // Reverse the userDatas array
      const reversedUserDatas = userDatas.reverse();

      // Exclude password and token from each user object
      const sanitizedUserData = reversedUserDatas.map(
        ({ user_password, emailToken, ...rest }) => rest
      );

      res.status(200).json({ success: true, userData: sanitizedUserData });
    } catch (error) {
      // Handling errors
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

// Assuming you have a route to handle the file upload
app.put(
  "/updateDocuments/:id",
  authenticateToken,
  authorizeToken,
  upload5.array("patient_upload_photo"),
  async (req, res) => {
    try {
      const id = req.params.id;
      const { files } = req;
      const patient_name = req.body.patient_name;

      // Check if files have been uploaded
      if (files && files.length > 0) {
        const updateFields = {};
        const updateFieldsUserData = {};

        // Iterate over each uploaded photo in the array
        files.forEach((photo, index) => {
          const filePath = `patient_hospital_files/${id}-${patient_name}/patient/${photo.filename}`;
          updateFields[`assign_patients.$.patient_upload_photo.${index}`] =
            filePath;
          updateFieldsUserData[`userData.$.patient_upload_photo.${index}`] =
            filePath;
        });

        if (Object.keys(updateFieldsUserData).length > 0) {
          await User.findOneAndUpdate(
            { "userData.unique_id": id }, // Query
            { $set: updateFieldsUserData }
          );
        }

        return res
          .status(200)
          .json({ success: true, message: "Assignment updated successfully" });
      } else {
        return res
          .status(400)
          .json({ success: false, message: "No files uploaded" });
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }
);

// async function listFiles(folderId) {
//   const res = await drive.files.list({
//     q: `'${folderId}' in parents and trashed = false`,
//     fields: 'files(id, name, mimeType)',
//   });
//   return res.data.files;
// }

// async function getFolderIdByPath(rootFolderId, pathArray) {
//   console.log("pathArray::", pathArray)
//   let currentId = rootFolderId;
//   for (const folderName of pathArray) {
//     const files = await listFiles(currentId);
//     const match = files.find(f => f.name === folderName && f.mimeType === 'application/vnd.google-apps.folder');
//     if (!match) return null;
//     currentId = match.id;
//   }
//   return currentId;
// }
async function listFiles(folderId) {
  let allFiles = [];
  let pageToken = null;

  do {
    const res = await drive.files.list({
      q: `'${folderId}' in parents and trashed = false`,
      fields: "nextPageToken, files(id, name, mimeType)",
      supportsAllDrives: true, // ✅ MUST for shared drives
      includeItemsFromAllDrives: true, // Optional but safe
      pageSize: 100, // increase if needed
      pageToken,
    });

    allFiles = allFiles.concat(res.data.files);
    pageToken = res.data.nextPageToken;
  } while (pageToken);

  return allFiles;
}
async function getFolderIdByPath(rootFolderId, pathArray) {
  console.log("pathArray::", pathArray);
  let currentId = rootFolderId;

  for (const rawName of pathArray) {
    const folderName = rawName.trim().toLowerCase(); // ✅ safe matching

    const files = await listFiles(currentId);
    const match = files.find(
      (f) =>
        f.mimeType === "application/vnd.google-apps.folder" &&
        f.name.trim().toLowerCase() === folderName
    );

    if (!match) return null;
    currentId = match.id;
  }
  return currentId;
}

const getLatestReportReply = async (body) => {
  const folderPath = [
    `${body.patient_id}-${body.patient_name}-${body.patient_department}-${body.patient_country}`,
    "patient",
    `Send-${body.hospital_name}`,
  ];

  // Traverse folder path under the root folder ID
  const targetFolderId = await getFolderIdByPath(FOLDER_ID, folderPath);
  console.log("targetFolderId", targetFolderId);

  if (!targetFolderId) {
    console.error(`Folder path not found: ${folderPath.join("/")}`);
    return null;
  }

  const filePrefix = `Report ${body.patient_id}-${body.patient_name}-${body.patient_department}-${body.patient_country}`;
  const latestReport = await getLatestReportFile(targetFolderId, filePrefix);

  console.log("latestReport", latestReport);

  if (!latestReport) {
    console.error(`No report file found for prefix: ${filePrefix}`);
    return null;
  }

  return {
    filename: latestReport.name,
    fileId: latestReport.id,
    downloadLink: `https://drive.google.com/uc?id=${latestReport.id}&export=download`,
  };
};

async function getLatestReportFile(folderId, filePrefix) {
  const files = await listFiles(folderId);
  const reportFiles = files.filter(
    (file) => file.name.startsWith(filePrefix) && file.name.endsWith(".pdf")
  );

  if (reportFiles.length === 0) return null;

  const sorted = reportFiles.sort((a, b) => {
    const numA = parseInt(a.name.split("-").pop().replace(".pdf", ""), 10);
    const numB = parseInt(b.name.split("-").pop().replace(".pdf", ""), 10);
    return numB - numA;
  });

  return sorted[0];
}

const getLatestReport = async (body) => {
  const folderPath = [
    `${body.hospId.patient_id}-${body.hospId.patient_name}-${body.hospId.patient_department}-${body.hospId.patient_country}`,
    "patient",
    `Send-${body.hospitalNames.hospitalName[0]}`,
  ];
  console.log("folderPath", folderPath);

  // Traverse folder path under the root folder ID
  const targetFolderId = await getFolderIdByPath(FOLDER_ID, folderPath);
  console.log("targetFolderId", targetFolderId);

  if (!targetFolderId) {
    console.error(`Folder path not found: ${folderPath.join("/")}`);
    return null;
  }

  const filePrefix = `Report ${body.hospId.patient_id}-${body.hospId.patient_name}-${body.hospId.patient_department}-${body.hospId.patient_country}`;
  const latestReport = await getLatestReportFile(targetFolderId, filePrefix);

  console.log("latestReport", latestReport);

  if (!latestReport) {
    console.error(`No report file found for prefix: ${filePrefix}`);
    return null;
  }

  return {
    filename: latestReport.name,
    fileId: latestReport.id,
    downloadLink: `https://drive.google.com/uc?id=${latestReport.id}&export=download`,
  };
};

const getLatestPDF = async (body, forField, hospitalName) => {
  const folderPath = [
    `${body.patient_id}-${body.patient_name}-${body.patient_department}-${body.patient_country}`,
    "patient",
    `Send-${hospitalName}`,
  ];
  console.log("folderPath", folderPath);

  // Traverse folder path under the root folder ID
  const targetFolderId = await getFolderIdByPath(FOLDER_ID, folderPath);
  console.log("targetFolderId", targetFolderId);

  if (!targetFolderId) {
    console.error(`Folder path not found: ${folderPath.join("/")}`);
    return null;
  }

  const filePrefix = `${forField} ${body.patient_id}-${body.patient_name}-${body.patient_department}-${body.patient_country}`;
  const latestReport = await getLatestReportFile(targetFolderId, filePrefix);

  console.log("latestReport", latestReport);

  if (!latestReport) {
    console.error(`No report file found for prefix: ${filePrefix}`);
    return null;
  }

  return {
    filename: latestReport.name,
    fileId: latestReport.id,
    downloadLink: `https://drive.google.com/uc?id=${latestReport.id}&export=download`,
  };
};

// Endpoint to send data to hospitals
app.post(
  "/sentToHospitals",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const hospital = await Hospital.find();
      let body = req.body;

      //Email Send Using Nodemailer****************************************************************************************************************** */
      const transporter = await createTransporter();

      // Mail_Template:---------------------------
      const subject = "Report";
      const mail_templates = await Mail_Template.find();

      const mailResponse = mail_templates.find((template) =>
        template.mailtemplate_subject.startsWith(subject)
      );

      const mailSettings = await findMailSettings();
      const fndMail = mailSettings[0];

      // Sample data with actual values
      const userDatas = {
        patient_id: body.hospId.patient_id || "",
        patient_name: body.hospId.patient_name || "",
        patient_age: body.hospId.patient_age || "",
        patient_gender: body.hospId.patient_gender || "",
        patient_country: body.hospId.patient_country || "",
        patient_department: body.hospId.patient_department || "",
        videoLink: body.hospId.videoLink
          ? `<a href="${body.hospId.videoLink}" target="_blank" rel="noopener noreferrer">View Video Report</a>`
          : "",
      };

      // Function to replace placeholders with actual values
      const replacePlaceholders = (template, data) => {
        let replacedTemplate = template;
        Object.entries(data).forEach(([key, value]) => {
          const placeholder = `{{ ${key} }}`;
          replacedTemplate = replacedTemplate.replace(
            new RegExp(placeholder, "g"),
            value
          );
        });
        return replacedTemplate;
      };

      // Replace placeholders with actual values in subject and body
      const replacedSubject = replacePlaceholders(
        mailResponse.mailtemplate_subject,
        userDatas
      );
      const replacedTemplate = replacePlaceholders(
        mailResponse.mailtemplate_paragraph,
        userDatas
      );

      // Example usage in your email attachments
      const attachments = await getLatestReport(body);
      if (attachments) {
        console.log(`Latest report file: ${attachments.filename}`);
      } else {
        console.error("No attachments found");
      }

      // Filter hospitals based on hospital_names array from the frontend
      const selectedHospitals = hospital.filter((hosp) =>
        body.selHosp.includes(hosp.hospital_name)
      );

      // Create recipients array from selected hospital data, filtering for email_type === 'Report'
      const recipients = selectedHospitals.flatMap((hosp) =>
        hosp.hospital_email
          .filter((email) => email.email_type === "Report")
          .map((email) => ({
            emailId: email.email,
            hospital: hosp.hospital_name,
          }))
      );

      // Group recipients by hospital
      const hospitalGroups = recipients.reduce((acc, recipient) => {
        if (!acc[recipient.hospital]) {
          acc[recipient.hospital] = [];
        }
        acc[recipient.hospital].push(recipient.emailId);
        return acc;
      }, {});

      // Send email for each hospital separately
      for (const [hospital, emails] of Object.entries(hospitalGroups)) {
        if (emails.length > 0) {
          const toEmail = emails[0]; // First email as primary recipient
          const ccEmails = emails.slice(1); // Rest as CC
          const emailResp = await sendEmail({
            from: `${fndMail.mailsetting_sender} <${fndMail.mailsetting_username}>`,
            to: toEmail,
            cc: ccEmails.length > 0 ? ccEmails : undefined,
            subject: replacedSubject,
            html: replacedTemplate,
            text: "Hello, please respond to this email.",
            attachments: [
              {
                filename: attachments.filename,
                path: attachments.downloadLink, // can be local or Google Drive URL
              },
            ],
          });

          await EmailReportResponse.create({
            email_id: emailResp.messageId,
            emailID: toEmail,
            hospital_name: hospital,
          });
        }
      }

      if (!body.hospId.resend) {
        await HospitalResponse.create({
          patient_id: body.hospId.patient_id,
          patient_name: body.hospId.patient_name || "",
          patient_department: body.hospId.patient_department || "",
          patient_gender: body.hospId.patient_gender || "",
          patient_age: body.hospId.patient_age || "",
          contact_person_name: body.hospId.contact_person_name || "",
          contact_person_mobile: body.hospId.contact_person_mobile || "",
          patient_country: body.hospId.patient_country || "",
          patient_mobile: body.hospId.patient_mobile || "",
          patient_email: body.hospId.patient_email || "",
          patient_dob: body.hospId.patient_dob || "",
          patient_status: body.hospId.patient_status || "",
          patient_address: body.hospId.patient_address || "",
          patient_passport_number: body.hospId.patient_passport_number || "",
          patient_passport_photo: body.hospId.patient_passport_photo || [],
          patient_visa_number: body.hospId.patient_visa_number || "",
          patient_visa_photo: body.hospId.patient_visa_photo || [],
          patient_upload_photo: body.hospId.patient_upload_photo || [],
          assistant_comment: body.hospId.assistant_comment || [],
          assigned_history: body.hospId.assigned_history || [],
          patient_weight: body.hospId.patient_weight || "",
          patient_height: body.hospId.patient_height || "",
          patient_month: body.hospId.patient_month || "",
          createdAt: body.hospId.createdAt || "",
          relation: body.hospId.relation || "Self",
          sent_to_hospitals: body.selHosp,
          sent_date: new Date(),
          unique_id: body.hospId.unique_id,
          assign_to: body.hospId.assign_to,

          videoLink: body.hospId.videoLink || "",
        });
      }

      return res
        .status(200)
        .json({ success: true, message: "Sent to Hospitals Successfully" });
    } catch (error) {
      console.error("Error sending data to hospitals:", error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }
);

//Email Reply to send starts:***********************************************************************
const storageReply = multer.memoryStorage(); // Store files in memory
const uploadReply = multer({ storage: storageReply }); // Fix: use correct key for storage

// API Route
app.post(
  "/emailReply",
  uploadReply.array("patient_upload_photo"),
  async (req, res) => {
    try {
      const { body, files } = req;

      // Construct folder paths
      const folderName = `${body.patient_id}-${body.patient_name}-${body.patient_department}-${body.patient_country}`;

      const uploadAndSave = async (
        fileBuffer,
        originalName,
        mimetype,
        folderName
      ) => {
        const extension = path.extname(originalName); // e.g., '.jpg'
        const baseName = path.basename(originalName, extension); // e.g., 'passport'
        const fileName = `${baseName}-${Date.now()}${extension}`; // e.g., 'passport-1716147025013.jpg'

        // Upload to Google Drive
        const driveFolderId = await createFolderIfNotExists(
          folderName,
          FOLDER_ID
        );
        const patientSubfolderId = await createFolderIfNotExists(
          "patient",
          driveFolderId
        );
        const fileId = await uploadBufferToDrive(
          fileBuffer,
          fileName,
          patientSubfolderId
        );

        return {
          url: `https://drive.google.com/file/d/${fileId}`,
          type: mimetype,
          filename: originalName,
        };
      };

      let uploadedFiles = [];

      if (files && files.length > 0) {
        for (const file of files) {
          const fileData = await uploadAndSave(
            file.buffer,
            file.originalname,
            file.mimetype,
            folderName
          );
          uploadedFiles.push(fileData);
        }
      }

      // 🟢 Parse allEmails array from request body
      const allEmails = JSON.parse(body.allEmails);

      if (!Array.isArray(allEmails) || allEmails.length === 0) {
        return res.status(400).json({ message: "Invalid email list" });
      }
      // ✅ Corrected: Extract 'email' field from each object
      const toEmail = allEmails[0]?.email; // First email as 'to'
      const ccEmails = allEmails.slice(1).map((emailObj) => emailObj.email); // Rest as CC

      if (!toEmail) {
        return res
          .status(400)
          .json({ message: "Primary email (toEmail) is missing" });
      }

      const mailSettings = await findMailSettings();
      const fndMail = mailSettings[0];

      // Fetch all response arrays
      const emailReportResponses = await EmailReportResponse.find().lean();
      const emailAppointmentResponses =
        await EmailAppointmentResponse.find().lean();
      const emailInvitationResponses =
        await EmailInvitationResponse.find().lean();
      const emailOnlineConsultationResponses =
        await EmailOnlineConsultationResponse.find().lean();
      const emailPickDropResponses = await EmailPickDropResponse.find().lean();

      // Regex pattern to extract PRN code from the subject
      const regex = /PRN-\w+/;

      let matchingEmail;
      let attachments = [];
      // Check the type of response and find the matching email accordingly
      if (body.response === "appointment") {
        attachments = await getLatestPDF(
          body,
          "Appointment",
          body.hospital_name
        );
        matchingEmail = emailAppointmentResponses.find((emailObj) => {
          const hasMatchingHospital =
            emailObj.hospital_name === body.hospital_name;
          const hasMatchingPrnCode = emailObj.email_response.some(
            (response) => {
              const subject = response.subject;
              const match = subject.match(regex);
              return match && match[0] === body.patient_id; // Match PRN code
            }
          );
          return hasMatchingHospital && hasMatchingPrnCode;
        });
      } else if (body.response === "invitation") {
        attachments = await getLatestPDF(
          body,
          "Invitation",
          body.invetition_hospital
        );
        matchingEmail = emailInvitationResponses.find((emailObj) => {
          const hasMatchingHospital =
            emailObj.hospital_name === body.invetition_hospital;
          const hasMatchingPrnCode = emailObj.email_response.some(
            (response) => {
              const subject = response.subject;
              const match = subject.match(regex);
              return match && match[0] === body.patient_id; // Match PRN code
            }
          );
          return hasMatchingHospital && hasMatchingPrnCode;
        });
      } else if (body.response === "onlineConsultation") {
        attachments = await getLatestPDF(
          body,
          "Online Consultation",
          body.consultation_hospital
        );
        matchingEmail = emailOnlineConsultationResponses.find((emailObj) => {
          const hasMatchingHospital =
            emailObj.hospital_name === body.consultation_hospital;
          const hasMatchingPrnCode = emailObj.email_response.some(
            (response) => {
              const subject = response.subject;
              const match = subject.match(regex);
              return match && match[0] === body.patient_id; // Match PRN code
            }
          );
          return hasMatchingHospital && hasMatchingPrnCode;
        });
      } else if (body.response === "pickDrop") {
        attachments = await getLatestPDF(
          body,
          "Pick & Drop",
          body.pickdrop_hospital
        );
        matchingEmail = emailPickDropResponses.find((emailObj) => {
          const hasMatchingHospital =
            emailObj.hospital_name === body.pickdrop_hospital;
          const hasMatchingPrnCode = emailObj.email_response.some(
            (response) => {
              const subject = response.subject;
              const match = subject.match(regex);
              return match && match[0] === body.patient_id; // Match PRN code
            }
          );
          return hasMatchingHospital && hasMatchingPrnCode;
        });
      } else if (body.response === "report") {
        attachments = await getLatestReportReply(body);
        matchingEmail = emailReportResponses.find((emailObj) => {
          const hasMatchingHospital =
            emailObj.hospital_name === body.hospital_name;
          const hasMatchingPrnCode = emailObj.email_response.some(
            (response) => {
              const subject = response.subject;
              const match = subject.match(regex);
              return match && match[0] === body.patient_id; // Match PRN code
            }
          );
          return hasMatchingHospital && hasMatchingPrnCode;
        });
      }

      // Set In-Reply-To and References headers if a matching thread is found
      let inReplyToHeader = "";
      if (matchingEmail) {
        const matchingEmailId = matchingEmail.email_id;
        inReplyToHeader = matchingEmailId; // Use found email_id for threading
      } else {
        inReplyToHeader = body.email_id; // Fallback to current email_id if no match found
      }

      if (files) {
        await Email_Reply.create({
          id: body.ids,
          email_unique_id: body.email_unique_id,
          email_id: body.email_id,
          email_id_reply: body.email_id_reply,
          hospital_name: body.hospitals_name,
          patient_health_comment: body.patient_health_comment,
          patient_upload_photo: uploadedFiles,
        });

        const transporter = await createTransporter();

        // Fetch mail templates conditionally
        const mail_template = await Mail_Template.find();
        let mailResponse;

        if (body.response === "appointment") {
          const subject = "Appointment";
          mailResponse = mail_template.find((template) =>
            template.mailtemplate_subject.startsWith(subject)
          );
        } else if (body.response === "invitation") {
          const subject = "Invitation";
          mailResponse = mail_template.find((template) =>
            template.mailtemplate_subject.startsWith(subject)
          );
        } else if (body.response === "pickDrop") {
          const subject = "Pick and Drop";
          mailResponse = mail_template.find((template) =>
            template.mailtemplate_subject.startsWith(subject)
          );
        } else if (body.response === "onlineConsultation") {
          const subject = "Online Consultation";
          mailResponse = mail_template.find((template) =>
            template.mailtemplate_subject.startsWith(subject)
          );
        } else if (body.response === "report") {
          const subject = "Report";
          mailResponse = mail_template.find((template) =>
            template.mailtemplate_subject.startsWith(subject)
          );
        }

        let formattedDate;
        let formattedTime;

        if (body.response !== "report") {
          // Determine the doctor date based on the available fields
          const doctorDate = body.doctor_date
            ? new Date(body.doctor_date)
            : body.invetition_date
              ? new Date(body.invetition_date)
              : body.pickdrop_date
                ? new Date(body.pickdrop_date)
                : body.consultation_date
                  ? new Date(body.consultation_date)
                  : null; // Default to null if no dates are provided
          if (!doctorDate) {
            return res.status(400).json({ message: "No valid date provided." });
          }

          formattedDate = doctorDate
            .toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
            .replace(/ /g, "-");

          formattedTime = doctorDate.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          });
        }

        let userDatas;

        // Prepare user data based on the type of response
        if (body.response === "appointment") {
          userDatas = {
            patient_id: body.patient_id || "",
            patient_name: body.patient_name || "",
            patient_age: body.patient_age || "",
            patient_gender: body.patient_gender || "",
            patient_country: body.patient_country || "",
            patient_department: body.patient_department || "",
            doctor_name: "Dr. " + body.doctor_name || "",
            hospital_name: body.hospital_name || "",
            doctor_date: formattedDate || "",
            doctor_time: formattedTime || "",
          };
        } else if (body.response === "invitation") {
          // Prepare attendants data for email
          let attendantDetails = "";
          if (Array.isArray(body.invitation_attendant)) {
            body.invitation_attendant.forEach((attendant, index) => {
              attendantDetails += `
        <b>Attendant ${index + 1} : ${attendant.attendant}</b><br>
        Relationship               : ${attendant.relation || ""}<br>
        Passport No                : ${attendant.passportNo || ""}
      `;
            });
          }

          // Set invitation message based on selection
          const invitationForData =
            body.invitationFor === "Patient"
              ? "VIL is required of the patient only."
              : body.invitationFor === "Attendant"
                ? "VIL is required for the attendant. The patient has a valid visa."
                : body.invitationFor === "Patient & Attendant"
                  ? "VIL is required for patient and attendant."
                  : "";

          // Sample data with actual values
          userDatas = {
            patient_id: body.patient_id || "",
            patient_name: body.patient_name || "",
            patient_age: body.patient_age || "",
            patient_mobile: body.patient_mobile || "",
            patient_email: body.patient_email || "",
            patient_department: body.patient_department || "",
            patient_address: body.patient_address || "",
            embassy: body.embassy || "",
            doctor_name: body.doctor_name || "",
            patient_passport_number:
              body.patient_passport_number || "Not available",
            patient_visa_number: body.patient_visa_number || "Not available",
            patient_gender: body.patient_gender || "",
            patient_country: body.patient_country || "",
            invitationFor: invitationForData,
            hospital_name: body.invetition_hospital || "",
            invetition_date: formattedDate || "",
            attendants: attendantDetails, // Pass the formatted attendant details
          };
        } else if (body.response === "pickDrop") {
          // Prepare attendants data for email
          let attendantDetails = "";
          body.attendant.forEach((attendant, index) => {
            attendantDetails += `Attendant ${index + 1}: ${attendant.name}<br>`;
          });

          userDatas = {
            patient_id: body.patient_id || "",
            patient_name: body.patient_name || "",
            patient_age: body.patient_age || "",
            patient_gender: body.patient_gender || "",
            patient_country: body.patient_country || "",
            patient_department: body.patient_department || "",
            hospital_name: body.pickdrop_hospital || "",
            patient_mobile: body.patient_mobile || "",
            contact_person_mobile: body.contact_person_mobile || "",
            attendants: attendantDetails, // Insert formatted attendant details
            pickdrop_date: formattedDate || "", // Correctly formatted date
            pickdrop_time: formattedTime || "", // Correctly formatted time
            pickdrop_from: body.pickdrop_from || "",
            pickdrop_to: body.pickdrop_to || "",
            // Conditionally show ✔️ or ❌ in black color based on truthiness of fields
            pickdrop_ambulance: body.pickdrop_ambulance ? "✔️" : "❌",
            pickdrop_attendant: body.pickdrop_attendant ? "✔️" : "❌",
            pickdrop_wheelchair: body.pickdrop_wheelchair ? "✔️" : "❌",
          };
        } else if (body.response === "onlineConsultation") {
          userDatas = {
            patient_id: body.patient_id || "",
            patient_name: body.patient_name || "",
            patient_age: body.patient_age || "",
            patient_gender: body.patient_gender || "",
            patient_country: body.patient_country || "",
            patient_department: body.patient_department || "",
            hospital_name: body.consultation_hospital || "",
            doctor_date: formattedDate || "",
            doctor_time: formattedTime || "",
            doctor_name: "Dr. " + body.doctor_name1 || "",
            user_mobile: body.mobile || "",
            user_name: body.name || "",
          };
        } else if (body.response === "report") {
          userDatas = {
            patient_id: body.patient_id || "",
            patient_name: body.patient_name || "",
            patient_age: body.patient_age || "",
            patient_gender: body.patient_gender || "",
            patient_country: body.patient_country || "",
            patient_department: body.patient_department || "",

            videoLink: body.videoLink
              ? `<a href="${body.videoLink}" target="_blank" rel="noopener noreferrer">View Video Report</a>`
              : "",
          };
        }

        const replacePlaceholders = (template, data) => {
          let replacedTemplate = template;
          Object.entries(data).forEach(([key, value]) => {
            const placeholder = `{{ ${key} }}`;
            replacedTemplate = replacedTemplate.replace(
              new RegExp(placeholder, "g"),
              value
            );
          });
          return replacedTemplate;
        };

        const replacedSubject = replacePlaceholders(
          mailResponse.mailtemplate_subject,
          userDatas
        );
        const replacedTemplate = replacePlaceholders(
          mailResponse.mailtemplate_paragraph,
          userDatas
        );

        const emailContent = `
          <p>${body.patient_health_comment}</p>
        ${replacedTemplate}
        `;

        // // const mergedPdfPath = await mergeFilesIntoPDF(attachments.downloadLink, files);
        // console.log("mergedPDFPath", mergedPdfPath)
        // console.log("attachments", attachments)

        const emailResp = await sendEmail({
          from: `${fndMail.mailsetting_sender} <${fndMail.mailsetting_username}>`,
          to: toEmail,
          cc: ccEmails.length > 0 ? ccEmails : undefined,
          subject: replacedSubject,
          text: "Hello, please respond to this email.",
          html: emailContent,
          attachments: [
            {
              filename: attachments.filename,
              path: attachments.downloadLink,
            },
          ],
          headers: {
            "In-Reply-To": inReplyToHeader,
            References: inReplyToHeader,
          },
        });

        // Conditional creation of email response based on response type
        if (body.response === "appointment") {
          await EmailAppointmentResponse.create({
            email_id: emailResp.messageId,
            emailID: toEmail,
            // emailID: emailResp.envelope.to[0],
            hospital_name: body.hospital_name, // Use the correct hospital name
          });
        } else if (body.response === "invitation") {
          await EmailInvitationResponse.create({
            email_id: emailResp.messageId,
            emailID: toEmail,
            // emailID: emailResp.envelope.to[0],
            hospital_name: body.invetition_hospital, // Use the correct hospital name
          });
        } else if (body.response === "onlineConsultation") {
          await EmailOnlineConsultationResponse.create({
            email_id: emailResp.messageId,
            emailID: toEmail,
            // emailID: emailResp.envelope.to[0],
            hospital_name: body.consultation_hospital, // Use the correct hospital name
          });
        } else if (body.response === "pickDrop") {
          await EmailPickDropResponse.create({
            email_id: emailResp.messageId,
            emailID: toEmail,
            // emailID: emailResp.envelope.to[0],
            hospital_name: body.pickdrop_hospital, // Use the correct hospital name
          });
        } else if (body.response === "report") {
          await EmailReportResponse.create({
            email_id: emailResp.messageId,
            emailID: toEmail,
            // emailID: emailResp.envelope.to[0],
            hospital_name: body.hospital_name, // Use the correct hospital name
          });
        }
        return res.status(200).json({
          success: true,
          message: `Reply sent to ${body.hospitals_name} successfully`,
        });
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }
);
// Endpoint email fetching
app.get(
  "/email_reply",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const email = await Email_Reply.find();
      res.status(200).json(email);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
//Email Reply to send ends:***********************************************************************

// Endpoint email fetching
app.get("/email", authenticateToken, authorizeToken, async function (req, res) {
  try {
    const email = await EmailReportResponse.find();
    res.status(200).json(email);
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
});

app.get(
  "/hospitalResponse",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      // Fetch hospital responses and send the response immediately
      const hospitalResponse = await HospitalResponse.find();
      res.status(200).json(hospitalResponse);
    } catch (error) {
      console.error("Error retrieving hospital responses:", error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }
);

app.delete(
  "/hospitalResponse/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      // Retrieve the ID from URL parameters
      const id = req.params.id;

      // Find and delete the HospitalResponse
      const hospitalResponse = await HospitalResponse.findOneAndDelete({
        unique_id: id,
      });

      // Check if HospitalResponse was found and deleted
      if (!hospitalResponse) {
        return res.status(400).json({
          success: false,
          message: "Hospital Response not found for the given ID",
        });
      }

      // Send success response
      return res.status(200).json({
        success: true,
        message: "Hospital Response deleted successfully",
      });
    } catch (error) {
      // Send error response with detailed message
      return res.status(500).json({
        success: false,
        message: "Failed to delete Hospital Response",
        error: error.message,
      });
    }
  }
);

//Appointments API's:-------------------------------------------------------------------------------------
app.post(
  "/appointment",
  authenticateToken,
  authorizeToken,
  upload4,
  async function (req, res) {
    try {
      const body = req.body;
      const files = req.files || {};
      const updateFields = {};
      const folderName = `${body.patient_id}-${body.patient_name}-${body.patient_department}-${body.patient_country}`;

      const rootFolderId = await createFolderIfNotExists(folderName, FOLDER_ID);
      const patientFolderId = await createFolderIfNotExists(
        "patient",
        rootFolderId
      );

      const knownFields = ["patient_passport_photo", "patient_visa_photo"];
      for (const field of knownFields) {
        const fileArray = files[field];
        if (fileArray && fileArray.length > 0) {
          const file = fileArray[0]; // get the first file
          const originalNameWithoutExt = path.parse(file.originalname).name;
          const fileExtension = path.extname(file.originalname);
          const fileName = `${originalNameWithoutExt}-${Date.now()}${fileExtension}`;

          const fileId = await uploadBufferToDrive(
            file.buffer,
            fileName,
            patientFolderId
          );
          updateFields[field] = [
            {
              url: `https://drive.google.com/file/d/${fileId}`,
              type: file.mimetype,
              filename: file.originalname,
            },
          ];
        } else if (body[field]) {
          try {
            const parsed = JSON.parse(body[field]);
            if (parsed && typeof parsed === "object") {
              updateFields[field] = [parsed];
            }
          } catch (e) {
            console.error(`Error parsing existing ${field}:`, e);
          }
        }
      }

      // Sending Mail Using Noidmailer Starts:***************************************************************************************
      const hospital = await Hospital.find();
      const transporter = await createTransporter();

      // Mail_Template:---------------------------
      const subject = "Appointment";
      const mail_templates = await Mail_Template.find();

      const mailResponse = mail_templates.find((template) =>
        template.mailtemplate_subject.startsWith(subject)
      );

      const mailSettings = await findMailSettings();
      const fndMail = mailSettings[0];

      // Extract doctor_date from the body
      const doctorDate = new Date(body.doctor_date);

      // Format doctor_date as 'DD-MMM-YYYY' (e.g., '10-Jan-2024')
      const formattedDate = doctorDate
        .toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
        .replace(/ /g, "-"); // Replaces spaces with dashes (e.g., '10-Jan-2024')

      // Format doctor_time as 'hh:mm AM/PM' (e.g., '6:30 PM')
      const formattedTime = doctorDate.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });

      // Sample data with actual values
      const userDatas = {
        patient_id: body.patient_id || "",
        patient_name: body.patient_name || "",
        patient_age: body.patient_age || "",
        patient_gender: body.patient_gender || "",
        patient_country: body.patient_country || "",
        patient_department: body.patient_department || "",
        doctor_name: "Dr. " + body.doctor_name || "",
        hospital_name: body.hospital_name || "",
        doctor_date: formattedDate || "", // '10-Jan-2024'
        doctor_time: formattedTime || "", // '6:30 PM'
      };

      // Function to replace placeholders with actual values
      const replacePlaceholders = (template, data) => {
        let replacedTemplate = template;
        Object.entries(data).forEach(([key, value]) => {
          const placeholder = `{{ ${key} }}`;
          replacedTemplate = replacedTemplate.replace(
            new RegExp(placeholder, "g"),
            value
          );
        });
        return replacedTemplate;
      };

      // Replace placeholders with actual values in subject and body
      const replacedSubject = replacePlaceholders(
        mailResponse.mailtemplate_subject,
        userDatas
      );
      const replacedTemplate = replacePlaceholders(
        mailResponse.mailtemplate_paragraph,
        userDatas
      );

      // Filter hospitals based on hospital_names array from the frontend
      const selectedHospitals = hospital.filter(
        (ele) => ele.hospital_name === body.hospital_name
      );

      // Create recipients array from selected hospital data, filtering for email_type === 'Report' or 'Appointment'
      const recipients = selectedHospitals.flatMap((hosp) =>
        hosp.hospital_email
          .filter(
            (email) =>
              email.email_type === "Report" ||
              email.email_type === "Appointment"
          )
          .map((email) => ({
            emailId: email.email,
            hospital: hosp.hospital_name,
          }))
      );

      const attachments = await getLatestPDF(
        body,
        "Appointment",
        body.hospital_name
      );
      if (attachments) {
        console.log(`Latest report file: ${attachments.filename}`);
      } else {
        console.error("No attachments found");
      }

      // Group recipients by hospital
      const hospitalGroups = recipients.reduce((acc, recipient) => {
        if (!acc[recipient.hospital]) {
          acc[recipient.hospital] = [];
        }
        acc[recipient.hospital].push(recipient.emailId);
        return acc;
      }, {});

      // Send email for each hospital separately
      for (const [hospital, emails] of Object.entries(hospitalGroups)) {
        if (emails.length > 0) {
          const toEmail = emails[0]; // First email as primary recipient
          const ccEmails = emails.slice(1); // Rest as CC

          const emailResp = await sendEmail({
            from: `${fndMail.mailsetting_sender} <${fndMail.mailsetting_username}>`,
            to: toEmail,
            cc: ccEmails.length > 0 ? ccEmails : undefined, // Add CC only if more than one email exists
            subject: replacedSubject,
            text: "Hello, please respond to this email.",
            html: replacedTemplate,
            attachments: [
              {
                filename: attachments.filename,
                path: attachments.downloadLink,
              },
            ],
          });

          await EmailAppointmentResponse.create({
            email_id: emailResp.messageId,
            emailID: toEmail,
            hospital_name: hospital,
          });
        }
      }
      // Sending Mail Using Noidmailer Ends:*****************************************************************************************

      if (!body.resend) {
        // Create the new appointment
        const newAppointment = await Appointment.create({
          id:
            "IMW-" +
            String(Math.floor(Math.random() * 100000)).padStart(5, "0"),
          patient_hospital_id: body.patient_hospital_id || "",
          doctor_name: body.doctor_name || "",
          hospital_name: body.hospital_name || "",
          doctor_date: body.doctor_date || "",
          // doctor_time: body.doctor_time || "",
          appointment_paragraph: body.appointment_paragraph || "",

          unique_id: body.unique_id || "",
          patient_id: body.patient_id || "",
          patient_name: body.patient_name || "",
          patient_mobile: body.patient_mobile || "",
          patient_gender: body.patient_gender || "",
          patient_age: body.patient_age || "",
          patient_status: body.patient_status || "",
          patient_month: body.patient_month || "",
          patient_dob: body.patient_dob || "",
          patient_country: body.patient_country || "",
          contact_person_mobile: body.contact_person_mobile || "",
          contact_person_name: body.contact_person_name || "",
          patient_department: body.patient_department || "",
          patient_weight: body.patient_weight || "",
          patient_height: body.patient_height || "",
          assistant_comment: body.assistant_comment || [],
          assign_to: body.assign_to || "",
          patient_passport_number: body.patient_passport_number || "",
          patient_passport_photo: updateFields.patient_passport_photo || [],
          patient_visa_number: body.patient_visa_number || "",
          patient_visa_photo: updateFields.patient_visa_photo || [],
        });
      }

      res.status(200).json({
        success: true,
        message: body.resend
          ? "An email was sent successfully"
          : "Appointment added and email sent successfully",
      });
    } catch (error) {
      console.error("Error occurred while creating appointment:", error);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/appointment",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const response = await Appointment.find();
      res.status(200).json(response);
    } catch (error) {
      console.error("Error retrieving hospital responses:", error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }
);
app.delete(
  "/appointment/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const appointment = await Appointment.findOneAndDelete({
        unique_id: req.params.id,
      });
      if (!appointment) {
        return res
          .status(400)
          .json({ success: false, message: "Appointment not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Appointment deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/appointment/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;

      // Appointment ki existing details ko fetch karo
      const appointment = await Appointment.findOne({ unique_id: id });

      const updatedFields = {
        patient_hospital_id:
          body.patient_hospital_id || appointment.patient_hospital_id,
        doctor_name: body.doctor_name || appointment.doctor_name,
        hospital_name: body.hospital_name || appointment.hospital_name,
        doctor_date: body.doctor_date || appointment.doctor_date,
        // doctor_time: body.doctor_time || appointment.doctor_time,
        appointment_paragraph:
          body.appointment_paragraph || appointment.appointment_paragraph,

        patient_name: body.patient_name || appointment.patient_name,
        patient_mobile: body.patient_mobile || appointment.patient_mobile,
        patient_gender: body.patient_gender || appointment.patient_gender,
        patient_age: body.patient_age || appointment.patient_age,
        patient_status: body.patient_status || appointment.patient_status,
        patient_month: body.patient_month || appointment.patient_month,
        patient_dob: body.patient_dob || appointment.patient_dob,
        patient_country: body.patient_country || appointment.patient_country,
        contact_person_mobile:
          body.contact_person_mobile || appointment.contact_person_mobile,
        contact_person_name:
          body.contact_person_name || appointment.contact_person_name,
        patient_department:
          body.patient_department || appointment.patient_department,
        patient_weight: body.patient_weight || appointment.patient_weight,
        patient_height: body.patient_height || appointment.patient_height,
        assistant_comment:
          body.assistant_comment || appointment.assistant_comment,
        patient_passport_number:
          body.patient_passport_number || appointment.patient_passport_number,
        patient_passport_photo:
          body.patient_passport_photo || appointment.patient_passport_photo,
        patient_visa_number:
          body.patient_visa_number || appointment.patient_visa_number,
        patient_visa_photo:
          body.patient_visa_photo || appointment.patient_visa_photo,
        assign_to: body.assign_to || appointment.assign_to,
      };

      const status = await Appointment.findOneAndUpdate(
        { unique_id: id }, // Filter criteria
        updatedFields,
        { new: true } // Return the updated document
      );

      if (!status) {
        return res
          .status(400)
          .json({ success: false, message: "Appointment not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Appointment updated successfully",
        status,
      });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/emailApptmt",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const email = await EmailAppointmentResponse.find();
      res.status(200).json(email);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

// //Invitation API's:-------------------------------------------------------------------------------------

const upload6 = multer({ storage: multer.memoryStorage() }).any();
app.post(
  "/invitation",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    upload6(req, res, async function (err) {
      if (err) {
        console.error(err);
        return res
          .status(400)
          .json({ success: false, message: "File upload error", error: err });
      }

      const { body } = req;
      const files = req.files || [];
      const updateFields = {};
      const folderName = `${body.patient_id}-${body.patient_name}-${body.patient_department}-${body.patient_country}`;
      try {
        const rootFolderId = await createFolderIfNotExists(
          folderName,
          FOLDER_ID
        );
        const patientFolderId = await createFolderIfNotExists(
          "patient",
          rootFolderId
        );

        const knownFields = ["patient_passport_photo", "patient_visa_photo"];
        for (const field of knownFields) {
          const file = files.find((f) => f.fieldname === field);
          if (file) {
            const originalNameWithoutExt = path.parse(file.originalname).name;
            const fileExtension = path.extname(file.originalname);
            const fileName = `${originalNameWithoutExt}-${Date.now()}${fileExtension}`;

            const fileId = await uploadBufferToDrive(
              file.buffer,
              fileName,
              patientFolderId
            );
            updateFields[field] = [
              {
                url: `https://drive.google.com/file/d/${fileId}`,
                type: file.mimetype,
                filename: file.originalname,
              },
            ];
          } else if (body[field]) {
            let parsed = body[field];
            if (typeof parsed === "string") {
              try {
                parsed = JSON.parse(parsed);
              } catch (e) {
                console.error(`Error parsing existing ${field}:`, e);
                parsed = null;
              }
            }
            if (parsed && typeof parsed === "object") {
              updateFields[field] = Array.isArray(parsed) ? parsed : [parsed];
            }
          }
        }

        const fileMapping = {};
        for (const file of files) {
          const match = file.fieldname.match(/^attendant_(\d+)_doc_(\d+)$/);
          if (match) {
            const [_, attendantIndex, docIndex] = match.map(Number);
            const originalNameWithoutExt = path.parse(file.originalname).name;
            const fileExtension = path.extname(file.originalname);
            const fileName = `${originalNameWithoutExt}-${Date.now()}${fileExtension}`;
            const fileId = await uploadBufferToDrive(
              file.buffer,
              fileName,
              patientFolderId
            );
            const fileData = {
              url: `https://drive.google.com/file/d/${fileId}`,
              type: file.mimetype,
              filename: file.originalname,
            };
            fileMapping[attendantIndex] = fileMapping[attendantIndex] || [];
            fileMapping[attendantIndex][docIndex] = fileData;
          }
        }

        let invetition_attendant = body.invetition_attendant || [];

        if (typeof invetition_attendant === "string") {
          try {
            invetition_attendant = JSON.parse(invetition_attendant);
          } catch (e) {
            console.error("Error parsing invetition_attendant:", e);
            invetition_attendant = [];
          }
        }

        updateFields.invetition_attendant = invetition_attendant.map(
          (attendant, index) => ({
            ...attendant,
            docs: fileMapping[index] || [],
          })
        );

        // Sending Mail Using Noidmailer Starts:***************************************************************************************
        const hospital = await Hospital.find();
        const transporter = await createTransporter();

        // Mail_Template:---------------------------
        const subject = "Invitation";
        const mail_templates = await Mail_Template.find();

        const mailResponse = mail_templates.find((template) =>
          template.mailtemplate_subject.startsWith(subject)
        );

        const mailSettings = await findMailSettings();
        const fndMail = mailSettings[0];

        // Extract and format date/time
        const doctorDate = new Date(body.invetition_date);
        const formattedDate = doctorDate
          .toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })
          .replace(/ /g, "-");
        const formattedTime = doctorDate.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        });

        // Prepare attendants data for email
        let attendantDetails = "";
        invetition_attendant.forEach((attendant, index) => {
          attendantDetails += `
        <b>Attendant ${index + 1}      : ${attendant.attendant}</b><br>
        Relationship               : ${attendant.relation || ""}<br>
        Passport No                : ${attendant.passportNo || ""}
      `;
        });

        // Set invitation message based on selection
        const invitationForData =
          body.invitationFor === "Patient"
            ? "VIL is required of the patient only."
            : body.invitationFor === "Attendant"
              ? "VIL is required for the attendant. The patient has a valid visa."
              : body.invitationFor === "Patient & Attendant"
                ? "VIL is required for patient and attendant."
                : "";

        // Sample data with actual values
        const userDatas = {
          patient_id: body.patient_id || "",
          patient_name: body.patient_name || "",
          patient_age: body.patient_age || "",
          patient_mobile: body.patient_mobile || "",
          patient_email: body.patient_email || "",
          patient_department: body.patient_department || "",
          patient_address: body.patient_address || "",
          embassy: body.embassy || "",
          doctor_name: body.doctor_name || "",
          patient_passport_number:
            body.patient_passport_number || "Not available",
          patient_visa_number: body.patient_visa_number || "Not available",
          patient_gender: body.patient_gender || "",
          patient_country: body.patient_country || "",
          invitationFor: invitationForData,
          hospital_name: body.invetition_hospital || "",
          hospital_name: body.invetition_hospital || "",
          invetition_date: formattedDate || "",
          attendants: attendantDetails, // Pass the formatted attendant details
        };

        // Function to replace placeholders with actual values
        const replacePlaceholders = (template, data) => {
          let replacedTemplate = template;
          Object.entries(data).forEach(([key, value]) => {
            const placeholder = `{{ ${key} }}`;
            replacedTemplate = replacedTemplate.replace(
              new RegExp(placeholder, "g"),
              value
            );
          });
          return replacedTemplate;
        };

        // Replace placeholders with actual values in subject and body
        const replacedSubject = replacePlaceholders(
          mailResponse.mailtemplate_subject,
          userDatas
        );
        const replacedTemplate = replacePlaceholders(
          mailResponse.mailtemplate_paragraph,
          userDatas
        );

        // Filter hospitals based on hospital_names array from the frontend
        const selectedHospitals = hospital.filter(
          (ele) => ele.hospital_name === body.invetition_hospital
        );

        // Create recipients array from selected hospital data, filtering for email_type === 'Report' or 'Invitation'
        const recipients = selectedHospitals.flatMap((hosp) =>
          hosp.hospital_email
            .filter(
              (email) =>
                email.email_type === "Report" ||
                email.email_type === "Invitation"
            )
            .map((email) => ({
              emailId: email.email,
              hospital: hosp.hospital_name,
            }))
        );

        const attachments = await getLatestPDF(
          body,
          "Invitation",
          body.invetition_hospital
        );
        if (attachments) {
          console.log(`Latest report file: ${attachments.filename}`);
        } else {
          console.error("No attachments found");
        }

        // Group recipients by hospital
        const hospitalGroups = recipients.reduce((acc, recipient) => {
          if (!acc[recipient.hospital]) {
            acc[recipient.hospital] = [];
          }
          acc[recipient.hospital].push(recipient.emailId);
          return acc;
        }, {});

        // Send email for each hospital separately
        for (const [hospital, emails] of Object.entries(hospitalGroups)) {
          if (emails.length > 0) {
            const toEmail = emails[0]; // First email as primary recipient
            const ccEmails = emails.slice(1); // Rest as CC

            const emailResp = await sendEmail({
              from: `${fndMail.mailsetting_sender} <${fndMail.mailsetting_username}>`,
              to: toEmail,
              cc: ccEmails.length > 0 ? ccEmails : undefined, // Add CC only if more than one email exists
              subject: replacedSubject,
              text: "Hello, please respond to this email.",
              html: replacedTemplate,
              attachments: [
                {
                  filename: attachments.filename,
                  path: attachments.downloadLink,
                },
              ],
            });

            await EmailInvitationResponse.create({
              email_id: emailResp.messageId,
              emailID: toEmail,
              hospital_name: hospital,
            });
          }
        }

        if (!body.resend) {
          // Create the new invitation
          const newInvitation = await Invitation.create({
            id:
              "IMW-" +
              String(Math.floor(Math.random() * 100000)).padStart(5, "0"),
            patient_hospital_id: body.patient_hospital_id || "",
            invetition_attendant: updateFields.invetition_attendant || [],
            invetition_hospital: body.invetition_hospital || "",
            invetition_date: body.invetition_date || "",
            doctor_name: body.doctor_name || "",
            invitationFor: body.invitationFor || "",
            invetition_paragraph: body.invetition_paragraph || "",
            unique_id: body.unique_id || "",
            patient_id: body.patient_id || "",
            patient_name: body.patient_name || "",
            patient_mobile: body.patient_mobile || "",
            patient_gender: body.patient_gender || "",
            patient_age: body.patient_age || "",
            patient_month: body.patient_month || "",
            patient_dob: body.patient_dob || "",
            assign_to: body.assign_to || "",
            patient_country: body.patient_country || "",
            contact_person_mobile: body.contact_person_mobile || "",
            contact_person_name: body.contact_person_name || "",
            patient_department: body.patient_department || "",
            patient_height: body.patient_height || "",
            patient_weight: body.patient_weight || "",

            patient_email: body.patient_email || "",
            patient_address: body.patient_address || "",
            lengthofstay: body.lengthofstay || "",
            embassy: body.embassy || "",
            patient_visa_number: body.patient_visa_number || "",
            patient_passport_photo: updateFields.patient_passport_photo || [],
            patient_visa_photo: updateFields.patient_visa_photo || [],
            patient_passport_number: body.patient_passport_number || "",
          });
        }
        res.status(200).json({
          success: true,
          message: body.resend
            ? "An email was sent successfully"
            : "Invitation added and email sent successfully",
        });
      } catch (error) {
        console.error("Error occurred while creating Invitation:", error);
        return res.status(500).json({
          success: false,
          message: "Internal server error",
          error: error,
        });
      }
    });
  }
);

app.get(
  "/invitation",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const response = await Invitation.find();
      res.status(200).json(response);
    } catch (error) {
      console.error("Error retrieving hospital responses:", error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }
);
app.delete(
  "/invitation/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const invitation = await Invitation.findOneAndDelete({
        unique_id: req.params.id,
      });
      if (!invitation) {
        return res
          .status(400)
          .json({ success: false, message: "Invitation not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Invitation deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/invitation/:id",
  authenticateToken,
  authorizeToken,
  upload6,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;
      const files = req.files;
      const folderName = `${body.patient_id}-${body.patient_name}-${body.patient_department}-${body.patient_country}`;

      // Parse JSON fields from request body
      const parseJSON = (value) => {
        try {
          return JSON.parse(value);
        } catch {
          return value;
        }
      };

      const invitation = await Invitation.findOne({ unique_id: id });
      if (!invitation) {
        return res
          .status(400)
          .json({ success: false, message: "Invitation not found" });
      }

      // Parse invetition_attendant safely
      let invetition_attendant = [];
      if (body.invetition_attendant) {
        try {
          invetition_attendant = JSON.parse(body.invetition_attendant);
        } catch (err) {
          return res.status(400).json({
            success: false,
            message: "Invalid invetition_attendant JSON",
          });
        }
      }

      const rootFolderId = await createFolderIfNotExists(folderName, FOLDER_ID);
      const patientFolderId = await createFolderIfNotExists(
        "patient",
        rootFolderId
      );

      // Prepare file mapping for each attendant index and doc index
      const fileMapping = {};
      for (const file of files) {
        const match = file.fieldname.match(/^attendant_(\d+)_doc_(\d+)$/);
        if (match) {
          const [_, attendantIndex, docIndex] = match.map(Number);
          const originalNameWithoutExt = path.parse(file.originalname).name;
          const fileExtension = path.extname(file.originalname);
          const fileName = `${originalNameWithoutExt}-${Date.now()}${fileExtension}`;
          const fileId = await uploadBufferToDrive(
            file.buffer,
            fileName,
            patientFolderId
          );
          const fileData = {
            url: `https://drive.google.com/file/d/${fileId}`,
            type: file.mimetype,
            filename: file.originalname,
          };
          fileMapping[attendantIndex] = fileMapping[attendantIndex] || [];
          fileMapping[attendantIndex][docIndex] = fileData;
        }
      }

      // Merge uploaded files with existing data
      const updatedAttendants = invetition_attendant.map((attendant, index) => {
        if (fileMapping[index]) {
          return {
            ...attendant,
            docs: fileMapping[index],
          };
        } else {
          return {
            ...attendant,
            docs: attendant.docs || [],
          };
        }
      });

      // Prepare update fields
      const updatedFields = {
        patient_hospital_id:
          body.patient_hospital_id || invitation.patient_hospital_id || "",
        invetition_attendant: updatedAttendants,
        invetition_hospital:
          body.invetition_hospital || invitation.invetition_hospital || "",
        invetition_date:
          body.invetition_date || invitation.invetition_date || "",
        doctor_name: body.doctor_name || invitation.doctor_name || "",
        invetition_paragraph:
          body.invetition_paragraph || invitation.invetition_paragraph || "",
        invitationFor: body.invitationFor || invitation.invitationFor || "",
        patient_name: body.patient_name || invitation.patient_name || "",
        patient_mobile: body.patient_mobile || invitation.patient_mobile || "",
        patient_gender: body.patient_gender || invitation.patient_gender || "",
        patient_age: body.patient_age || invitation.patient_age || "",
        patient_month: body.patient_month || invitation.patient_month || "",
        patient_dob: body.patient_dob || invitation.patient_dob || "",
        patient_country:
          body.patient_country || invitation.patient_country || "",
        contact_person_mobile:
          body.contact_person_mobile || invitation.contact_person_mobile || "",
        contact_person_name:
          body.contact_person_name || invitation.contact_person_name || "",
        patient_department:
          body.patient_department || invitation.patient_department || "",
        patient_height: body.patient_height || invitation.patient_height || "",
        patient_weight: body.patient_weight || invitation.patient_weight || "",
        assign_to: body.assign_to || invitation.assign_to || "",

        patient_email: body.patient_email || invitation.patient_email || "",
        patient_address:
          body.patient_address || invitation.patient_address || "",
        lengthofstay: body.lengthofstay || invitation.lengthofstay || "",
        embassy: body.embassy || invitation.embassy || "",
        patient_visa_number:
          body.patient_visa_number || invitation.patient_visa_number || "",

        patient_passport_number:
          body.patient_passport_number ||
          invitation.patient_passport_number ||
          "",

        patient_visa_photo:
          parseJSON(body.patient_visa_photo) ||
          invitation.patient_visa_photo ||
          [],
        patient_passport_photo:
          parseJSON(body.patient_passport_photo) ||
          invitation.patient_passport_photo ||
          [],
      };

      // Update the invitation document in the database
      const status = await Invitation.findOneAndUpdate(
        { unique_id: id }, // Filter criteria
        updatedFields,
        { new: true } // Return the updated document
      );

      if (!status) {
        return res
          .status(400)
          .json({ success: false, message: "Invitation not found" });
      }

      return res.status(200).json({
        success: true,
        message: "Invitation updated successfully",
        status,
      });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

app.get(
  "/emailInvitation",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const email = await EmailInvitationResponse.find();
      res.status(200).json(email);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//Pick&Drop API's:-------------------------------------------------------------------------------------
// const upload9 = multer({ storage: multer.memoryStorage() }).single(
//   "upload_ticket"
// );
const upload9 = multer({ storage: multer.memoryStorage() }).any();
app.post(
  "/pickdrop",
  authenticateToken,
  authorizeToken,
  upload9,
  async function (req, res) {
    try {
      const body = req.body;
      const updateFields = {};
      // let uploadTicket = "";
      if (req.files && req.files.length > 0) {
        const {
          patient_id,
          patient_name,
          patient_department,
          patient_country,
        } = body;
        const folderName = `${patient_id}-${patient_name}-${patient_department}-${patient_country}`;

        // Step 1: Create main folder and subfolder ("patient")
        const rootFolderId = await createFolderIfNotExists(
          folderName,
          FOLDER_ID
        );
        const patientFolderId = await createFolderIfNotExists(
          "patient",
          rootFolderId
        );

        const knownFields = ["upload_ticket"];
        for (const field of knownFields) {
          const files = req.files || [];
          const file = files.find((f) => f.fieldname === field);
          if (file) {
            const originalNameWithoutExt = path.parse(file.originalname).name;
            const fileExtension = path.extname(file.originalname);
            const fileName = `${originalNameWithoutExt}-${Date.now()}${fileExtension}`;

            const fileId = await uploadBufferToDrive(
              file.buffer,
              fileName,
              patientFolderId
            );
            updateFields[field] = [
              {
                url: `https://drive.google.com/file/d/${fileId}`,
                type: file.mimetype,
                filename: file.originalname,
              },
            ];
          } else if (body[field]) {
            let parsed = body[field];
            if (typeof parsed === "string") {
              try {
                parsed = JSON.parse(parsed);
              } catch (e) {
                console.error(`Error parsing existing ${field}:`, e);
                parsed = null;
              }
            }
            if (parsed && typeof parsed === "object") {
              updateFields[field] = Array.isArray(parsed) ? parsed : [parsed];
            }
          }
        }
        // // Step 2: Prepare file
        // const originalName = req.file.originalname;
        // // const fileName = `${Date.now()}-${originalName}`;
        // const extension = path.extname(req.file.originalname);
        // const baseName = path.basename(req.file.originalname, extension);
        // const fileName = `${baseName}-${Date.now()}${extension}`;

        // // Step 3: Upload buffer to Google Drive
        // const fileId = await uploadFileBufferToDrive(
        //   req.file.buffer,
        //   patientSubfolderId,
        //   fileName
        // );

        // // Optional: store the virtual path or fileId as needed
        // uploadTicket = `https://drive.google.com/file/d/${fileId}/view?usp=sharing`;
      }

      // Sending Mail Using Noidmailer Starts:***************************************************************************************
      const hospital = await Hospital.find();
      const transporter = await createTransporter();

      // Mail_Template:---------------------------
      const subject = "Pick and Drop";
      const mail_templates = await Mail_Template.find();

      const mailResponse = mail_templates.find((template) =>
        template.mailtemplate_subject.startsWith(subject)
      );

      const mailSettings = await findMailSettings();
      const fndMail = mailSettings[0];

      // Parse the attendants data safely
      let attendant = [];

      try {
        // Check if body.attendant is a string (possible JSON) and attempt to parse it
        if (typeof body.attendant === "string") {
          attendant = JSON.parse(body.attendant) || []; // Parse attendant data as JSON
        } else {
          // If body.attendant is already an object, use it directly
          attendant = body.attendant || [];
        }
      } catch (parseError) {
        console.log("Invalid JSON in 'attendant' field:", parseError);
        return res.status(400).json({
          success: false,
          message: "Invalid JSON in 'attendant' field",
          error: parseError,
        });
      }

      // Prepare attendants data for email
      let attendantDetails = "";
      attendant.forEach((attendant, index) => {
        attendantDetails += `Attendant ${index + 1}: ${attendant.name}<br>`;
      });

      // Correctly parsing the date/time from pickdrop_date
      const doctorDate = new Date(body.pickdrop_date);
      const formattedDate = doctorDate
        .toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
        .replace(/ /g, "-");
      const formattedTime = doctorDate.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });

      // Sample data with actual values to populate the email template
      const userDatas = {
        patient_id: body.patient_id || "",
        patient_name: body.patient_name || "",
        patient_age: body.patient_age || "",
        patient_gender: body.patient_gender || "",
        patient_country: body.patient_country || "",
        patient_department: body.patient_department || "",
        hospital_name: body.pickdrop_hospital || "",
        patient_mobile: body.patient_mobile || "",
        contact_person_mobile: body.assistant_mobile || "",
        attendants: attendantDetails, // Insert formatted attendant details
        pickdrop_date: formattedDate || "", // Correctly formatted date
        pickdrop_time: formattedTime || "", // Correctly formatted time
        pickdrop_from: body.pickdrop_from || "",
        pickdrop_to: body.pickdrop_to || "",

        // Conditionally show ✔️ or ❌ in black color based on truthiness of fields
        pickdrop_ambulance: body.pickdrop_ambulance ? "✅" : "",
        pickdrop_attendant: body.pickdrop_attendant ? "✅" : "",
        pickdrop_wheelchair: body.pickdrop_wheelchair ? "✅" : "",
      };

      // Function to replace placeholders with actual values
      const replacePlaceholders = (template, data) => {
        let replacedTemplate = template;
        Object.entries(data).forEach(([key, value]) => {
          const placeholder = `{{ ${key} }}`;
          replacedTemplate = replacedTemplate.replace(
            new RegExp(placeholder, "g"),
            value
          );
        });
        return replacedTemplate;
      };

      // Replace placeholders with actual values in subject and body
      const replacedSubject = replacePlaceholders(
        mailResponse.mailtemplate_subject,
        userDatas
      );
      const replacedTemplate = replacePlaceholders(
        mailResponse.mailtemplate_paragraph,
        userDatas
      );

      // Filter hospitals based on hospital_names array from the frontend
      const selectedHospitals = hospital.filter(
        (ele) => ele.hospital_name === body.pickdrop_hospital
      );

      // Create recipients array from selected hospital data, filtering for email_type === 'Report' or 'Pick & Drop'
      const recipients = selectedHospitals.flatMap((hosp) =>
        hosp.hospital_email
          .filter(
            (email) =>
              email.email_type === "Report" ||
              email.email_type === "Pick & Drop"
          )
          .map((email) => ({
            emailId: email.email,
            hospital: hosp.hospital_name,
          }))
      );

      const attachments = await getLatestPDF(
        body,
        "Pick & Drop",
        body.pickdrop_hospital
      );
      if (attachments) {
        console.log(`Latest report file: ${attachments.filename}`);
      } else {
        console.error("No attachments found");
      }

      // Group recipients by hospital
      const hospitalGroups = recipients.reduce((acc, recipient) => {
        if (!acc[recipient.hospital]) {
          acc[recipient.hospital] = [];
        }
        acc[recipient.hospital].push(recipient.emailId);
        return acc;
      }, {});

      // Send email for each hospital separately
      for (const [hospital, emails] of Object.entries(hospitalGroups)) {
        if (emails.length > 0) {
          const toEmail = emails[0]; // First email as primary recipient
          const ccEmails = emails.slice(1); // Rest as CC

          const emailResp = await sendEmail({
            from: `${fndMail.mailsetting_sender} <${fndMail.mailsetting_username}>`,
            to: toEmail,
            cc: ccEmails.length > 0 ? ccEmails : undefined, // Add CC only if more than one email exists
            subject: replacedSubject,
            text: "Hello, please respond to this email.",
            html: replacedTemplate,
            attachments: [
              {
                filename: attachments.filename,
                path: attachments.downloadLink,
              },
            ],
          });

          await EmailPickDropResponse.create({
            email_id: emailResp.messageId,
            emailID: toEmail,
            hospital_name: hospital,
          });
        }
      }
      // Sending Mail Using Noidmailer Ends:*****************************************************************************************

      if (!body.resend) {
        // Create the new pickdrop
        const newPick = await PickDrop.create({
          // pickdrop_time: body.pickdrop_time || "",
          id:
            "IMW-" +
            String(Math.floor(Math.random() * 100000)).padStart(5, "0"),
          patient_hospital_id: body.patient_hospital_id || "",
          pickdrop_hospital: body.pickdrop_hospital || "",
          pickdrop_date: body.pickdrop_date || "",
          pickdrop_from: body.pickdrop_from || "",
          pickdrop_to: body.pickdrop_to || "",
          pickdrop_noOfPatient: body.pickdrop_noOfPatient || "",
          pickdrop_paragraph: body.pickdrop_paragraph || "",
          pickdrop_wheelchair: body.pickdrop_wheelchair || "",
          pickdrop_ambulance: body.pickdrop_ambulance || "",
          pickdrop_attendant: body.pickdrop_attendant || "",
          driver_name: body.driver_name || null, // Optional
          driver_mobile: body.driver_mobile || null, // Optional
          // upload_ticket: uploadTicket || null, // Optional
          upload_ticket: updateFields.upload_ticket || [],
          attendant: JSON.parse(body.attendant) || [],
          pickdrop_from_address: body.pickdrop_from_address || "",
          gps_link_from: body.gps_link_from || "",
          gps_link_to: body.gps_link_to || "",
          pickdrop_to_address: body.pickdrop_to_address || "",

          unique_id: body.unique_id || "",
          patient_id: body.patient_id || "",
          patient_name: body.patient_name || "",
          patient_mobile: body.patient_mobile || "",
          patient_gender: body.patient_gender || "",
          patient_age: body.patient_age || "",
          patient_month: body.patient_month || "",
          patient_dob: body.patient_dob || "",
          patient_country: body.patient_country || "",
          contact_person_mobile: body.contact_person_mobile || "",
          contact_person_name: body.contact_person_name || "",
          patient_department: body.patient_department || "",
          patient_height: body.patient_height || "",
          patient_weight: body.patient_weight || "",
          assign_to: body.assign_to || "",
        });
      }
      res.status(200).json({
        success: true,
        message: body.resend
          ? "An email was sent successfully"
          : "Pick&Drop added and email sent successfully",
      });
    } catch (error) {
      console.error("Error occurred while creating Pick&Drop:", error);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/pickdrop",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const response = await PickDrop.find();
      res.status(200).json(response);
    } catch (error) {
      console.error("Error retrieving hospital responses:", error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }
);
app.delete(
  "/pickdrop/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const invitation = await PickDrop.findOneAndDelete({
        unique_id: req.params.id,
      });
      if (!invitation) {
        return res
          .status(400)
          .json({ success: false, message: "Pick&Drop not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Pick&Drop deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
function safeParseUploadTicket(data) {
  if (!data) return [];

  if (Array.isArray(data)) return data;

  if (typeof data === "object") return [data];

  if (typeof data === "string") {
    try {
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [parsed];
    } catch (e) {
      console.error("Error parsing upload_ticket string:", e);
      return [];
    }
  }

  return [];
}

app.put(
  "/pickdrop/:id",
  authenticateToken,
  authorizeToken,
  upload9,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;
      const updateFields = {};

      // Check if a new file is uploaded or not
      if (req.files && req.files.length > 0) {
        const {
          patient_id,
          patient_name,
          patient_department,
          patient_country,
        } = body;

        const folderName = `${patient_id}-${patient_name}-${patient_department}-${patient_country}`;
        const rootFolderId = await createFolderIfNotExists(folderName, FOLDER_ID);
        const patientFolderId = await createFolderIfNotExists("patient", rootFolderId);

        const knownFields = ["upload_ticket"];
        for (const field of knownFields) {
          const files = req.files.filter((f) => f.fieldname === field);
          if (files.length > 0) {
            updateFields[field] = [];
            for (const file of files) {
              const originalNameWithoutExt = path.parse(file.originalname).name;
              const fileExtension = path.extname(file.originalname);
              const fileName = `${originalNameWithoutExt}-${Date.now()}${fileExtension}`;

              const fileId = await uploadBufferToDrive(
                file.buffer,
                fileName,
                patientFolderId
              );
              updateFields[field].push({
                url: `https://drive.google.com/file/d/${fileId}`,
                type: file.mimetype,
                filename: file.originalname,
              });
            }
          }
        }
      } else if (body.upload_ticket) {
        // body.upload_ticket kabhi string[] bhi aa sakta hai
        const raw = Array.isArray(body.upload_ticket)
          ? body.upload_ticket
          : [body.upload_ticket];

        updateFields.upload_ticket = raw.flatMap((item) =>
          safeParseUploadTicket(item)
        );
      }

      // Prepare updated fields
      const updatedFields = {
        // pickdrop_time: body.pickdrop_time || "",
        pickdrop_hospital: body.pickdrop_hospital || "",
        patient_hospital_id: body.patient_hospital_id || "",
        pickdrop_date: body.pickdrop_date || "",
        pickdrop_from: body.pickdrop_from || "",
        pickdrop_to: body.pickdrop_to || "",
        pickdrop_noOfPatient: body.pickdrop_noOfPatient || "",
        pickdrop_paragraph: body.pickdrop_paragraph || "",
        pickdrop_wheelchair: body.pickdrop_wheelchair || "",
        pickdrop_ambulance: body.pickdrop_ambulance || "",
        pickdrop_attendant: body.pickdrop_attendant || "",
        driver_name: body.driver_name || "",
        driver_mobile: body.driver_mobile || "",
        attendant: JSON.parse(body.attendant) || [],
        // upload_ticket: uploadTicket,
        upload_ticket: updateFields.upload_ticket || [],
        pickdrop_from_address: body.pickdrop_from_address || "",
        pickdrop_to_address: body.pickdrop_to_address || "",
        gps_link_from: body.gps_link_from || "",
        gps_link_to: body.gps_link_to || "",

        patient_name: body.patient_name || "",
        patient_mobile: body.patient_mobile || "",
        patient_gender: body.patient_gender || "",
        patient_age: body.patient_age || "",
        patient_month: body.patient_month || "",
        patient_dob: body.patient_dob || "",
        patient_country: body.patient_country || "",
        contact_person_mobile: body.contact_person_mobile || "",
        contact_person_name: body.contact_person_name || "",
        patient_department: body.patient_department || "",
        patient_height: body.patient_height || "",
        patient_weight: body.patient_weight || "",
        assign_to: body.assign_to || "",
      };

      const status = await PickDrop.findOneAndUpdate(
        { unique_id: id }, // Filter criteria
        updatedFields,
        { new: true } // Return the updated document
      );

      if (!status) {
        return res
          .status(400)
          .json({ success: false, message: "Pick&Drop not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Pick&Drop updated successfully",
        status,
      });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/emailPickDrop",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const email = await EmailPickDropResponse.find();
      res.status(200).json(email);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//Doctor's Profile API's:---------------------------------------------------------------------------------------------
// Define the absolute path to the upload directory
const uploadDirectory7 = path.join(
  __dirname,
  "..",
  "..",
  "my-app",
  "upload",
  "doctor's_profile"
);

if (!fs.existsSync(uploadDirectory7)) {
  fs.mkdirSync(uploadDirectory7, { recursive: true });
}

const storage7 = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDirectory7);
  },
  filename: function (req, file, cb) {
    const userName = req.body.doctor_name; // Assuming doctor_name is sent in the request body
    const ext = path.extname(file.originalname);
    const filename = userName + ext;
    cb(null, filename);
  },
});

const upload7 = multer({ storage: storage7 }).single("doctor_pic");

app.post(
  "/doctor_profile",
  authenticateToken,
  authorizeToken,
  upload7,
  async function (req, res) {
    try {
      const body = req.body;
      const file = req.file; // Access the uploaded file

      // Determine doctor_pic path
      const doctorPicPath = file
        ? `upload/doctor's_profile/${body.doctor_name}${path.extname(
          file.originalname
        )}`
        : "";

      // Check for existing doctor
      const existing = await Doctor_Profile.findOne({
        doctor_name: body.doctor_name,
      });
      if (existing) {
        return res.status(400).send({
          success: false,
          message: "Duplicate Doctor not allowed",
        });
      }

      // Convert department to an array if it's a JSON string or comma-separated string
      let departmentArray = body.department;

      // Handle the case where department is passed as a stringified array
      if (typeof departmentArray === "string") {
        try {
          departmentArray = JSON.parse(departmentArray); // Try parsing as JSON array
        } catch (e) {
          // If not a valid JSON, assume it's a comma-separated string and split it
          departmentArray = departmentArray
            .split(",")
            .map((item) => item.trim());
        }
      }

      const newId =
        "IMW-" + String(Math.floor(Math.random() * 100000)).padStart(5, "0");

      // Create the new doctor profile
      const newDoctor = await Doctor_Profile.create({
        doctor_id: newId,
        doctor_name: body.doctor_name,
        doctor_hospital: body.doctor_hospital,
        doctor_pic: doctorPicPath, // Only set if file is uploaded
        doctor_speciality: body.doctor_speciality,
        doctor_about: body.doctor_about,
        doctor_mobile: body.doctor_mobile,
        doctor_email: body.doctor_email,
        department: departmentArray,
        doctor_experience: body.doctor_experience,
        doctor_qualification: body.doctor_qualification,
      });

      res.status(200).json({
        success: true,
        message: "Doctor added successfully",
        doctor_id: newDoctor.doctor_id,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }
);

app.get(
  "/doctor_profile",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const response = await Doctor_Profile.find();
      res.status(200).json(response);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/doctor_profile/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const doctor = await Doctor_Profile.findOneAndDelete({
        doctor_id: req.params.id,
      });
      if (!doctor) {
        return res
          .status(400)
          .json({ success: false, message: "Doctor not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Doctor deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/doctor_profile/:id",
  authenticateToken,
  authorizeToken,
  upload7,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;
      const ext = req.file ? path.extname(req.file.originalname) : "";

      // Parse the department field from the request body
      const departmentArray = body.department
        ? JSON.parse(body.department)
        : [];

      const doctor = await Doctor_Profile.findOneAndUpdate(
        { doctor_id: id }, // Filter criteria
        {
          doctor_name: body.doctor_name,
          doctor_hospital: body.doctor_hospital,
          doctor_pic: req.file
            ? "upload/doctor's_profile/" + body.doctor_name + ext
            : body.doctor_pic, // Use existing photo if no file was uploaded
          doctor_speciality: body.doctor_speciality,
          doctor_about: body.doctor_about,
          department: departmentArray,
          doctor_mobile: body.doctor_mobile,
          doctor_email: body.doctor_email,
          doctor_experience: body.doctor_experience,
          doctor_qualification: body.doctor_qualification,
        }, // Updated fields
        { new: true } // Return the updated document
      );
      if (!doctor) {
        return res
          .status(400)
          .json({ success: false, message: "Doctor not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Doctor updated successfully",
        doctor,
      });
    } catch (error) {
      console.log(error);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//Online Consultation API's:-------------------------------------------------------------------------------------
app.post(
  "/online_consultation",
  authenticateToken,
  authorizeToken,
  upload6,
  async function (req, res) {
    try {
      const body = req.body;
      const files = req.files || {};

      const updateFields = {};
      const folderName = `${body.patient_id}-${body.patient_name}-${body.patient_department}-${body.patient_country}`;

      const rootFolderId = await createFolderIfNotExists(folderName, FOLDER_ID);
      const patientFolderId = await createFolderIfNotExists(
        "patient",
        rootFolderId
      );

      const knownFields = ["patient_passport_photo", "patient_visa_photo"];
      for (const field of knownFields) {
        const fileArray = files[field];
        if (fileArray && fileArray.length > 0) {
          updateFields[field] = [];

          for (const file of fileArray) {
            const originalNameWithoutExt = path.parse(file.originalname).name;
            const fileExtension = path.extname(file.originalname);
            const fileName = `${originalNameWithoutExt}-${Date.now()}${fileExtension}`;

            const fileId = await uploadBufferToDrive(
              file.buffer,
              fileName,
              patientFolderId
            );

            updateFields[field].push({
              url: `https://drive.google.com/file/d/${fileId}`,
              type: file.mimetype,
              filename: file.originalname,
            });
          }
        } else if (body[field]) {
          let parsed = body[field];
          if (typeof parsed === "string") {
            try {
              parsed = JSON.parse(parsed);
            } catch (e) {
              console.error(`Error parsing existing ${field}:`, e);
              parsed = null;
            }
          }
          if (parsed && typeof parsed === "object") {
            updateFields[field] = Array.isArray(parsed) ? parsed : [parsed];
          }
        }
      }

      // Sending Mail Using Noidmailer Starts:***************************************************************************************
      const hospital = await Hospital.find();
      const transporter = await createTransporter();

      // Mail_Template:---------------------------
      const subject = "Online Consultation";
      const mail_templates = await Mail_Template.find();

      const mailResponse = mail_templates.find((template) =>
        template.mailtemplate_subject.startsWith(subject)
      );

      const mailSettings = await findMailSettings();
      const fndMail = mailSettings[0];

      // Correctly parsing the date/time from pickdrop_date
      const doctorDate = new Date(body.consultation_date);
      const formattedDate = doctorDate
        .toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
        .replace(/ /g, "-");
      const formattedTime = doctorDate.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });

      // Sample data with actual values
      const userDatas = {
        patient_id: body.patient_id || "",
        patient_name: body.patient_name || "",
        patient_age: body.patient_age || "",
        patient_gender: body.patient_gender || "",
        patient_country: body.patient_country || "",
        patient_department: body.patient_department || "",
        hospital_name: body.consultation_hospital || "",
        doctor_date: formattedDate || "",
        doctor_time: formattedTime || "",
        doctor_name: "Dr. " + body.doctor_name1 || "",
        user_mobile: body.mobile || "",
        user_name: body.name || "",
      };

      // Function to replace placeholders with actual values
      const replacePlaceholders = (template, data) => {
        let replacedTemplate = template;
        Object.entries(data).forEach(([key, value]) => {
          const placeholder = `{{ ${key} }}`;
          replacedTemplate = replacedTemplate.replace(
            new RegExp(placeholder, "g"),
            value
          );
        });
        return replacedTemplate;
      };

      // Replace placeholders with actual values in subject and body
      const replacedSubject = replacePlaceholders(
        mailResponse.mailtemplate_subject,
        userDatas
      );
      const replacedTemplate = replacePlaceholders(
        mailResponse.mailtemplate_paragraph,
        userDatas
      );

      // Filter hospitals based on hospital_names array from the frontend
      const selectedHospitals = hospital.filter(
        (ele) => ele.hospital_name === body.consultation_hospital
      );

      // Create recipients array from selected hospital data, filtering for email_type === 'Report' or 'Invitation'
      const recipients = selectedHospitals.flatMap((hosp) =>
        hosp.hospital_email
          .filter(
            (email) =>
              email.email_type === "Report" ||
              email.email_type === "Online Consultation"
          )
          .map((email) => ({
            emailId: email.email,
            hospital: hosp.hospital_name,
          }))
      );

      const attachments = await getLatestPDF(
        body,
        "Online Consultation",
        body.consultation_hospital
      );
      if (attachments) {
        console.log(`Latest report file: ${attachments.filename}`);
      } else {
        console.error("No attachments found");
      }

      // Group recipients by hospital
      const hospitalGroups = recipients.reduce((acc, recipient) => {
        if (!acc[recipient.hospital]) {
          acc[recipient.hospital] = [];
        }
        acc[recipient.hospital].push(recipient.emailId);
        return acc;
      }, {});

      // Send email for each hospital separately
      for (const [hospital, emails] of Object.entries(hospitalGroups)) {
        if (emails.length > 0) {
          const toEmail = emails[0]; // First email as primary recipient
          const ccEmails = emails.slice(1); // Rest as CC

          const emailResp = await sendEmail({
            from: `${fndMail.mailsetting_sender} <${fndMail.mailsetting_username}>`,
            to: toEmail,
            cc: ccEmails.length > 0 ? ccEmails : undefined, // Add CC only if more than one email exists
            subject: replacedSubject,
            text: "Hello, please respond to this email.",
            html: replacedTemplate,
            attachments: attachments
              ? [
                {
                  filename: attachments.filename,
                  path: attachments.downloadLink,
                },
              ]
              : [],
          });

          await EmailOnlineConsultationResponse.create({
            email_id: emailResp.messageId,
            emailID: toEmail,
            hospital_name: hospital,
          });
        }
      }
      // Sending Mail Using Noidmailer Ends:*****************************************************************************************

      // // Handling uploaded files
      // if (files) {
      //   // Filter for the specific fieldname 'patient_passport_photo'
      //   const passportPhoto = files.find(file => file.fieldname === 'patient_passport_photo');

      //   // Check if the passport photo exists
      //   if (passportPhoto) {
      //     const passportPhotoPath = `patient_hospital_files/${body.patient_id}-${body.patient_name}-${body.patient_department}-${body.patient_country}/patient/${passportPhoto.filename}`;
      //     updateFields["patient_passport_photo"] = passportPhotoPath;
      //   }
      // }

      if (!body.resend) {
        // Create the new online_consultation
        const newConsultation = await Consultation.create({
          id:
            "IMW-" +
            String(Math.floor(Math.random() * 100000)).padStart(5, "0"),
          doctor_name1: body.doctor_name1 || "",
          patient_hospital_id: body.patient_hospital_id || "",
          consultation_hospital: body.consultation_hospital || "",
          consultation_date: body.consultation_date || "",
          consultation_status: body.consultation_status || "",
          consultation_paragraph: body.consultation_paragraph || "",

          unique_id: body.unique_id || "",
          patient_id: body.patient_id || "",
          patient_status: body.patient_status || "",
          patient_name: body.patient_name || "",
          patient_mobile: body.patient_mobile || "",
          patient_gender: body.patient_gender || "",
          patient_age: body.patient_age || "",
          patient_month: body.patient_month || "",
          patient_dob: body.patient_dob || "",
          patient_country: body.patient_country || "",
          contact_person_mobile: body.contact_person_mobile || "",
          contact_person_name: body.contact_person_name || "",
          patient_department: body.patient_department || "",
          patient_height: body.patient_height || "",
          patient_weight: body.patient_weight || "",
          assistant_comment: body.assistant_comment || [],
          assign_to: body.assign_to || "",
          patient_passport_number: body.patient_passport_number || "",
          // 👇 This must pull from updateFields, not body
          patient_passport_photo: updateFields.patient_passport_photo || [],
        });
        console.log("newConsultation:", newConsultation);
      }
      res.status(200).json({
        success: true,
        message: body.resend
          ? "An email was sent successfully"
          : "Consultation added and email sent successfully",
      });
    } catch (error) {
      console.error("Error occurred while creating appointment:", error);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/online_consultation",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const response = await Consultation.find();
      res.status(200).json(response);
    } catch (error) {
      console.error("Error retrieving hospital responses:", error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }
);
app.delete(
  "/online_consultation/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const consultation = await Consultation.findOneAndDelete({
        unique_id: req.params.id,
      });
      if (!consultation) {
        return res
          .status(400)
          .json({ success: false, message: "Consultation not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Consultation deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/online_consultation/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;
      const patient = await Consultation.findOne({ unique_id: id });

      const updatedFields = {
        doctor_name1: body.doctor_name1 || patient.doctor_name1,
        patient_hospital_id:
          body.patient_hospital_id || patient.patient_hospital_id,
        consultation_hospital:
          body.consultation_hospital || patient.consultation_hospital,
        consultation_date: body.consultation_date || patient.consultation_date,
        consultation_status:
          body.consultation_status || patient.consultation_status,
        consultation_paragraph:
          body.consultation_paragraph || patient.consultation_paragraph,

        patient_name: body.patient_name || patient.patient_name,
        patient_status: body.patient_status || patient.patient_status,
        patient_mobile: body.patient_mobile || patient.patient_mobile,
        patient_gender: body.patient_gender || patient.patient_gender,
        patient_age: body.patient_age || patient.patient_age,
        patient_month: body.patient_month || patient.patient_month,
        patient_dob: body.patient_dob || patient.patient_dob,
        patient_country: body.patient_country || patient.patient_country,
        contact_person_mobile:
          body.contact_person_mobile || patient.contact_person_mobile,
        contact_person_name:
          body.contact_person_name || patient.contact_person_name,
        patient_department:
          body.patient_department || patient.patient_department,
        patient_height: body.patient_height || patient.patient_height,
        patient_weight: body.patient_weight || patient.patient_weight,
        assistant_comment: body.assistant_comment || patient.assistant_comment,
        assign_to: body.assign_to || patient.assign_to,
        patient_passport_number:
          body.patient_passport_number || patient.patient_passport_number || "",
        patient_passport_photo:
          body.patient_passport_photo || patient.patient_passport_photo || [],
      };

      const status = await Consultation.findOneAndUpdate(
        { unique_id: id }, // Filter criteria
        updatedFields,
        { new: true } // Return the updated document
      );

      if (!status) {
        return res
          .status(400)
          .json({ success: false, message: "Consultation not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Consultation updated successfully",
        status,
      });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/emailOnlineConsultation",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const email = await EmailOnlineConsultationResponse.find();
      res.status(200).json(email);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//Add Faq's API's:-------------------------------------------------------------------------------------
app.post(
  "/add_faq",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;

      // Check if an add_faq with the same addfaq_id already exists
      const existing = await Add_Faq.findOne({ addfaq_id: body.addfaq_id });
      if (existing) {
        return res
          .status(400)
          .json({ success: false, message: "Duplicate Add faq's not allowed" });
      }

      // Create the new add_faq
      const newAdd_faq = await Add_Faq.create({
        addfaq_id: body.addfaq_id || "",
        addfaq_question: body.addfaq_question || "",
        addfaq_categories: body.addfaq_categories || "",
        addfaq_sub_catefgories: body.addfaq_sub_catefgories || "",
        addfaq_answer: body.addfaq_answer || "",
        date_created: body.date_created || "",
        date_modified: body.date_modified || "",
      });

      res.status(200).json({
        success: true,
        message: "Add faq's added successfully",
      });
    } catch (error) {
      console.error("Error occurred while creating appointment:", error);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/add_faq",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const status = await Add_Faq.find();
      res.status(200).json(status);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/add_faq/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const add_faq = await Add_Faq.findOneAndDelete({
        addfaq_id: req.params.id,
      });
      if (!add_faq) {
        return res
          .status(400)
          .json({ success: false, message: "Add faq's not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Add faq's deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/add_faq/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;
      const updatedFields = {
        addfaq_question: body.addfaq_question || "",
        addfaq_categories: body.addfaq_categories || "",
        addfaq_sub_catefgories: body.addfaq_sub_catefgories || "",
        addfaq_answer: body.addfaq_answer || "",
        date_created: body.date_created || "",
        date_modified: body.date_modified || "",
      };

      const status = await Add_Faq.findOneAndUpdate(
        { addfaq_id: id }, // Filter criteria
        updatedFields,
        { new: true } // Return the updated document
      );

      if (!status) {
        return res
          .status(400)
          .json({ success: false, message: "Add faq's not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Add faq's updated successfully",
        status,
      });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

app.get("/patient-files/:patientId", (req, res) => {
  const { patientId } = req.params;
  const patientName = req.query.patientName;
  const patientDepartment = req.query.patientDepartment;
  const patientCountry = req.query.patientCountry;
  const hospitalName = req.query.hospitalName;

  const folderPath = path.join(
    __dirname,
    "my-app",
    "patient_hospital_files",
    `${patientId}-${patientName}-${patientDepartment}-${patientCountry}`,
    "patient",
    "Send-" + hospitalName
  );

  fs.readdir(folderPath, (err, files) => {
    if (err) {
      return res.status(500).json({ error: "Unable to scan files" });
    }

    // Filter PDF files
    const pdfFiles = files.filter((file) => file.endsWith(".pdf"));
    res.json({ files });
  });
});

//............................................... AUTHENTICATION .............................................................
// Route to send OTP
const axios = require("axios");
app.post("/sendOTP", async function (req, res) {
  try {
    const body = req.body;

    // Verify reCAPTCHA Starts:------------------------------
    const reCaptchas = await ReCaptcha.find();

    // Decrypt the keys before sending them
    const decryptedReCaptchas = reCaptchas.map((item) => ({
      reCaptcha_id: item.reCaptcha_id,
      site_key: item.site_key,
      secret_key: item.secret_key,
    }));

    const secretKey = decryptedReCaptchas[0].secret_key; // Replace with your secret key
    const recaptchaUrl = `https://www.google.com/recaptcha/api/siteverify?secret=${secretKey}&response=${body.recaptchaToken}`;

    const recaptchaResponse = await axios.post(recaptchaUrl);
    const recaptchaData = recaptchaResponse.data;

    if (!recaptchaData.success) {
      return res
        .status(400)
        .json({ success: false, message: "CAPTCHA validation failed" });
    }
    // Verify reCAPTCHA Ends:------------------------------

    const transporter = await createTransporter();

    // Mail_Template:---------------------------
    const mail_template = await Mail_Template.find();
    const subject = "CRM login OTP";

    const mailLogin = mail_template.find((template) =>
      template.mailtemplate_subject.startsWith(subject)
    );

    const sms_temp = await SMS_Template.find();
    const sms_setting = await SMS_Setting.find();
    const subjectSMS = "Login OTP";

    const smsLogin = sms_temp.find((template) =>
      template.smstemplate_subject.startsWith(subjectSMS)
    );

    const mailSettings = await findMailSettings();
    const fndMail = mailSettings[0];

    // Get the input value and trim spaces from the phone number
    const inputValue = body.formData.value.trim();
    const sanitizedPhoneNumber = inputValue.replace(/\s+/g, "");

    // Check if formData is an email or a phone number
    const isEmail = /\S+@\S+\.\S+/.test(body.formData.value);
    const isPhoneNumber = /^\+\d{1,3}\d{10}$/.test(sanitizedPhoneNumber); // No space after country code

    // Check if password is provided
    if (!body.formData.password) {
      return res
        .status(400)
        .json({ success: false, message: "Password is required" });
    }

    if (!isEmail && !isPhoneNumber) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid Email or Phone Number" });
    }

    // Find newUser based on email or mobile
    let newUser;
    if (isEmail) {
      newUser = await UserData.findOne({ user_email: body.formData.value });
    } else if (isPhoneNumber) {
      newUser = await UserData.findOne({ user_mobile: sanitizedPhoneNumber });
    }

    if (!newUser) {
      return res
        .status(400)
        .json({ success: false, message: "Incorrect Email or Phone Number" });
    }

    // Check if the provided password matches the user's stored password
    const isPasswordValid = await bcrypt.compare(
      body.formData.password,
      newUser.user_password
    );
    if (!isPasswordValid) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid password" });
    }

    // Generate OTP
    const OTP = Math.floor(100000 + Math.random() * 900000);
    const formattedOTP = `${OTP}`; // Define the OTP format

    // Sample data with actual values
    const userDatas = {
      user: newUser.user_name,
      otp: formattedOTP,
    };

    // Function to replace placeholders with actual values
    const replacePlaceholders = (template, data) => {
      let replacedTemplate = template;
      Object.entries(data).forEach(([key, value]) => {
        const placeholder = `{{ ${key} }}`;
        replacedTemplate = replacedTemplate.replace(
          new RegExp(placeholder, "g"),
          value
        );
      });
      return replacedTemplate;
    };

    // Replace placeholders with actual values
    const replacedTemplate = replacePlaceholders(
      mailLogin.mailtemplate_paragraph,
      userDatas
    );

    if (isEmail) {
      const existEmail = await UserOTP.findOne({
        user_email: body.formData.value,
      });

      // Additional validation: Check if access_status is enabled
      if (existEmail && newUser.user_access !== "ENABLED") {
        return res.status(400).json({
          success: false,
          message: "Access Status is not Enabled for this Email",
        });
      }

      if (existEmail) {
        // Update existing OTP data
        await UserOTP.findByIdAndUpdate(existEmail._id, { user_otp: OTP });
      } else {
        // Save new OTP data
        await UserOTP.create({
          user_email: body.formData.value,
          user_otp: OTP,
        });
      }

      // const mailOptions = {
      //   from: `${fndMail.mailsetting_sender} ${mailLogin.mailtemplate_subject} ${fndMail.mailsetting_username}`,
      //   to: newUser.user_email,
      //   subject: mailLogin.mailtemplate_subject,
      //   html: replacedTemplate, // Use the replaced template as HTML content
      // };

      // // Send email
      // transporter.sendMail(mailOptions, (error, info) => {
      //   if (error) {
      //     console.error("Email error:", error); // Log any error that occurs during email sending
      //     return res
      //       .status(400)
      //       .json({ success: false, message: "Email not sent" });
      //   } else {
      //     return res.status(200).json({
      //       success: true,
      //       message: `OTP sent successfully at your email id: ${newUser.user_email}`,
      //       email: newUser.user_email,
      //     });
      //   }
      // });
      try {
        const emailResp = await sendEmail({
          from: `${fndMail.mailsetting_sender} ${mailLogin.mailtemplate_subject} ${fndMail.mailsetting_username}`,
          to: newUser.user_email,
          subject: mailLogin.mailtemplate_subject,
          html: replacedTemplate,
          text: "Hello, please respond to this email.",

          // attachments field skip kar do agar nahi bhejna
        });

        return res.status(200).json({
          success: true,
          message: `OTP sent successfully at your email id: ${newUser.user_email}`,
          email: newUser.user_email,
          gmailResponse: emailResp,
        });
      } catch (error) {
        console.error("Email error:", error);
        return res
          .status(400)
          .json({ success: false, message: "Email not sent" });
      }
    } else if (isPhoneNumber) {
      // Replace placeholders with actual values
      let replacedSMSTemplate = replacePlaceholders(
        smsLogin.smstemplate_paragraph,
        userDatas
      );

      // Replace </p> with new lines, remove HTML tags, replace &nbsp; with a space, and remove any newline characters
      replacedSMSTemplate = replacedSMSTemplate
        .replace(/<\/p>/g, "\n\n") // Add two new lines after each </p>
        .replace(/<\/?[^>]+(>|$)/g, "") // Remove all HTML tags
        .replace(/&nbsp;/g, " "); // Replace HTML space entities with regular spaces

      const existPhone = await UserOTP.findOne({
        user_mobile: body.formData.value,
      });

      if (existPhone && newUser.user_access !== "ENABLED") {
        return res.status(400).json({
          success: false,
          message: "Access Status is not Enabled for this Phone Number",
        });
      }

      if (existPhone) {
        await UserOTP.findByIdAndUpdate(existPhone._id, { user_otp: OTP });
      } else {
        await UserOTP.create({
          user_mobile: body.formData.value,
          user_otp: OTP,
        });
      }

      // Sending OTP via Textlocal
      const apiKey = sms_setting[0].smssetting_APIKey; // Your Textlocal API Key
      const sender = sms_setting[0].smssetting_sender; // Sender ID provided by Textlocal
      const textlocalUrl = "https://api.textlocal.in/send/"; // Textlocal SMS API endpoint

      try {
        const response = await axios.post(textlocalUrl, null, {
          params: {
            apiKey,
            numbers: `${body.formData.value}`, // Ensure this is correct
            message: replacedSMSTemplate,
            sender,
          },
        });

        if (response.data.status === "success") {
          return res.status(200).json({
            success: true,
            message: `OTP sent successfully to your mobile number: ${body.formData.value}`,
            mobile: newUser.user_mobile,
          });
        } else {
          return res.status(400).json({
            success: false,
            message: "Failed to send OTP via SMS",
          });
        }
      } catch (error) {
        console.error(
          "SMS error:",
          error.response ? error.response.data : error.message
        );
        return res.status(400).json({
          success: false,
          message: "Failed to send OTP via SMS",
        });
      }
    }
  } catch (error) {
    console.error("Server error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

//verifiying OTP
app.post("/verifyingOTP", async function (req, res) {
  try {
    const { OTP, user_email, user_mobile } = req.body;

    // Check if OTP is provided
    if (!OTP) {
      return res
        .status(400)
        .json({ success: false, message: "OTP is Required" });
    }

    // Check if user_email or user_mobile is provided
    if (!user_email && !user_mobile) {
      return res
        .status(400)
        .json({ success: false, message: "User Email or Mobile is Required" });
    }

    // Find the OTP for the specific user
    const fndOTP = await UserOTP.findOne({
      user_otp: OTP,
      $or: [{ user_email: user_email }, { user_mobile: user_mobile }],
    });

    if (!fndOTP) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid OTP or User Details" });
    }

    // Find the user
    let user = await UserData.findOne({
      $or: [{ user_email: user_email }, { user_mobile: user_mobile }],
    });

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // Activate user account
    user.user_account = "ACTIVE";
    await user.save();

    // Delete OTP after successful verification
    await UserOTP.deleteOne({ user_otp: OTP });

    // Generate JWT Token
    const token = jwt.sign(
      {
        user_id: user.user_id,
        user_name: user.user_name,
        user_mobile: user.user_mobile,
        user_email: user.user_email,
        user_role: user.user_role,
        user_photo: user.user_photo,
        user_access: user.user_access,
        user_account: user.user_account,
      },
      jwt_key
    );

    return res.status(200).json({
      success: true,
      message: "OTP Verified Successfully",
      token: token,
    });
  } catch (error) {
    console.error("Error verifying OTP:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
});

//verifiying OTP
app.post("/verifyingPasswordOTP", async function (req, res) {
  try {
    const { OTP, mobilePassword, passwordStore } = req.body;

    // Check if required fields are provided
    if (!OTP) {
      return res
        .status(400)
        .json({ success: false, message: "OTP is Required" });
    }
    if (!mobilePassword) {
      return res
        .status(400)
        .json({ success: false, message: "Mobile or Email is Required" });
    }
    if (!passwordStore) {
      return res
        .status(400)
        .json({ success: false, message: "New Password is Required" });
    }

    // Find OTP for the specific user
    const fndOTP = await PasswordOTPverification.findOne({
      user_otp: OTP,
      $or: [{ user_email: mobilePassword }, { user_mobile: mobilePassword }],
    });

    if (!fndOTP) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid OTP or User Details" });
    }

    // Find the user associated with this OTP
    const user = await UserData.findOne({
      $or: [{ user_email: mobilePassword }, { user_mobile: mobilePassword }],
    });

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // Encrypt the new password
    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(passwordStore, salt);

    // Update user's password securely
    await UserData.findOneAndUpdate(
      { _id: user._id },
      { user_password: hashPassword }
    );

    // Delete OTP after successful verification
    await PasswordOTPverification.deleteOne({ user_otp: OTP });

    return res.status(200).json({
      success: true,
      message: "Password Updated & OTP Verified Successfully",
    });
  } catch (error) {
    console.error("Error verifying OTP:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
});

//........................................................ MASTERDATA ..................................................................................

//country API's:-------------------------------------------------------------------------------------------------
app.post(
  "/country",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;

      // Check if the country name already exists
      const existingCountry = await Country.findOne({
        country_name: body.name,
      });
      if (existingCountry) {
        return res.status(400).send({
          success: false,
          message: "Duplicate Country name not allowed",
        });
      }

      // Create the new country
      const newCountry = await Country.create({
        country_id: body.newCountryId,
        country_name: body.name,
        country_code: body.code,
      });

      res.status(200).json({
        success: true,
        message: "Country added successfully",
        country_id: newCountry.country_id,
      });
    } catch (error) {
      console.log("error", error.message);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/country",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const countries = await Country.find();
      res.status(200).json(countries);
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/country/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const country = await Country.findOneAndDelete({
        country_id: req.params.id,
      });
      if (!country) {
        return res
          .status(404)
          .json({ success: false, message: "Country not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Country deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/country/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;
      const country = await Country.findOneAndUpdate(
        { country_id: id }, // Filter criteria
        { country_name: body.name, country_code: body.code }, // Updated fields
        { new: true } // Return the updated document
      );
      if (!country) {
        return res
          .status(404)
          .json({ success: false, message: "Country not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Country updated successfully",
        country,
      });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//state API's:----------------------------------------------------------------------------------------------------
app.post(
  "/state",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;

      // Find the country ObjectId based on the provided country name
      const country = await Country.findOne({
        country_name: body.country_name,
      });

      if (!country) {
        return res
          .status(400)
          .json({ success: false, message: "Country not found" });
      }

      const state = await State.findOne({ state_name: body.state_name });
      if (state) {
        return res
          .status(400)
          .json({ success: false, message: "Duplicate not allowed" });
      }
      // Create the new state with the country ObjectId
      await State.create({
        state_id: body.state_id,
        state_name: body.state_name,
        country_name: country.country_name, // Assign the ObjectId of the country
      });
      return res.status(200).json({
        success: true,
        message: "State added successfully",
        state_id: body.state_id,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get("/state", authenticateToken, authorizeToken, async function (req, res) {
  try {
    const states = await State.find();
    res.status(200).json(states);
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
});
app.delete(
  "/state/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const state = await State.findOneAndDelete({ state_id: req.params.id });
      if (!state) {
        return res
          .status(404)
          .json({ success: false, message: "State not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "State deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/state/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;

      // Check if the updated state name already exists with a different country name
      const existingState = await State.findOne({
        state_name: body.state_name,
        country_name: { $ne: body.country_name },
      });
      if (existingState) {
        return res.status(400).json({
          success: false,
          message: "State name already exists with a different country",
        });
      }

      // Perform the state update
      const state = await State.findOneAndUpdate(
        { state_id: id }, // Filter criteria
        { country_name: body.country_name, state_name: body.state_name }, // Updated fields
        { new: true } // Return the updated document
      );

      if (!state) {
        return res
          .status(400)
          .json({ success: false, message: "State not found" });
      }

      return res
        .status(200)
        .json({ success: true, message: "State updated successfully", state });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//city API's:-----------------------------------------------------------------------------------------------------
app.post("/city", authenticateToken, authorizeToken, async function (req, res) {
  try {
    const body = req.body;

    // Find country and state documents
    const country = await Country.findOne({ country_name: body.country_name });
    const state = await State.findOne({ state_name: body.state_name });

    // Check if country and state documents exist
    if (!country || !state) {
      return res
        .status(400)
        .json({ success: false, message: "Country or state not found" });
    }

    // Check for duplicate city within the same country and state
    let foundDuplicate = await City.findOne({
      city_name: body.city_name,
      state_name: body.state_name,
      country_name: body.country_name,
    });

    if (foundDuplicate) {
      return res.status(400).json({
        success: false,
        message: "Duplicate City not allowed in the same country and state",
      });
    }

    // Create the new city
    let arry = await City.create({
      city_id: body.city_id,
      city_name: body.city_name,
      state_name: body.state_name,
      country_name: body.country_name,
    });
    return res.status(200).json({
      success: true,
      message: "City added successfully",
      city_id: body.city_id,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
});

app.get("/city", authenticateToken, authorizeToken, async function (req, res) {
  try {
    const city = await City.find();
    res.status(200).json(city);
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
});
app.delete(
  "/city/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const city = await City.findOneAndDelete({ city_id: req.params.id });
      if (!city) {
        return res
          .status(404)
          .json({ success: false, message: "City not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "City deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/city/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;
      // Check for duplicate city within the same country and state
      let foundDuplicate = await City.findOne({
        city_name: body.city_name,
        state_name: body.state_name,
        country_name: body.country_name,
      });

      if (foundDuplicate) {
        return res.status(400).json({
          success: false,
          message: "Duplicate City not allowed in the same country and state",
        });
      }

      const city = await City.findOneAndUpdate(
        { city_id: id }, // Filter criteria
        {
          country_name: body.country_name,
          state_name: body.state_name,
          city_name: body.city_name,
        }, // Updated fields
        { new: true } // Return the updated document
      );
      if (!city) {
        return res
          .status(404)
          .json({ success: false, message: "City not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "City updated successfully", city });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//departments API's:---------------------------------------------------------------------------------------------
app.post(
  "/department",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;

      // Check if the department name already exists
      const existingDepartment = await Department.findOne({
        department_name: body.department_name,
      });
      if (existingDepartment) {
        return res.status(400).send({
          success: false,
          message: "Duplicate Department not allowed",
        });
      }

      // Create the new department
      const newDepartment = await Department.create({
        department_id: body.newDepartmentId,
        department_name: body.department_name,
      });

      res.status(200).json({
        success: true,
        message: "Department added successfully",
        department_id: newDepartment.department_id,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/department",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const department = await Department.find();
      res.status(200).json(department);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/department/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const department = await Department.findOneAndDelete({
        department_id: req.params.id,
      });
      if (!department) {
        return res
          .status(400)
          .json({ success: false, message: "Department not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Department deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/department/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;
      const department = await Department.findOneAndUpdate(
        { department_id: id }, // Filter criteria
        { department_name: body.department_name }, // Updated fields
        { new: true } // Return the updated document
      );
      if (!department) {
        return res
          .status(400)
          .json({ success: false, message: "Department not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Department updated successfully",
        department,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//relation API's:---------------------------------------------------------------------------------------------
app.post(
  "/relation",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      // Check if the relation name already exists
      const existingRelation = await Relation.findOne({
        relation_name: body.relation_name,
      });
      if (existingRelation) {
        return res
          .status(400)
          .send({ success: false, message: "Duplicate Relation not allowed" });
      }

      // Create the new relation
      const newRelation = await Relation.create({
        relation_id: body.newRelationId,
        relation_name: body.relation_name,
      });

      res.status(200).json({
        success: true,
        message: "Relation added successfully",
        relation_id: newRelation.relation_id,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/relation",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const relation = await Relation.find();
      res.status(200).json(relation);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/relation/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const relation = await Relation.findOneAndDelete({
        relation_id: req.params.id,
      });
      if (!relation) {
        return res
          .status(400)
          .json({ success: false, message: "Relation not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Relation deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/relation/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;
      const relation = await Relation.findOneAndUpdate(
        { relation_id: id }, // Filter criteria
        { relation_name: body.relation_name }, // Updated fields
        { new: true } // Return the updated document
      );
      if (!relation) {
        return res
          .status(400)
          .json({ success: false, message: "Relation not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Relation updated successfully",
        relation,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//reCaptcha API's:---------------------------------------------------------------------------------------------
// Your existing POST route for adding reCaptcha keys
app.post(
  "/reCaptcha",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const { site_key, secret_key } = req.body;
      const generateNewAccessId = () => {
        return (
          "IMW-" + String(Math.floor(Math.random() * 100000)).padStart(5, "0")
        );
      };
      const newId = generateNewAccessId();

      // Check if site_key or secret_key already exists
      const existingKeys = await ReCaptcha.findOne({
        $or: [{ site_key: site_key }, { secret_key: secret_key }],
      });

      if (existingKeys) {
        // Check which key is duplicate and send the appropriate message
        if (existingKeys.site_key === site_key) {
          return res.status(400).send({
            success: false,
            message: "Duplicate Site key not allowed",
          });
        }
        if (existingKeys.secret_key === secret_key) {
          return res.status(400).send({
            success: false,
            message: "Duplicate Secret key not allowed",
          });
        }
      }

      // Encrypt the keys before saving them
      const encryptedSiteKey = site_key;
      const encryptedSecretKey = secret_key;

      const newreCaptcha = await ReCaptcha.create({
        reCaptcha_id: newId,
        site_key: encryptedSiteKey,
        secret_key: encryptedSecretKey,
      });

      res.status(200).json({
        success: true,
        message: "Data added successfully",
      });
    } catch (error) {
      console.log(error);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

// Your existing GET route for fetching reCaptcha keys
app.get("/reCaptcha", async function (req, res) {
  try {
    const reCaptchas = await ReCaptcha.find();

    // Decrypt the keys before sending them
    const decryptedReCaptchas = reCaptchas.map((item) => ({
      reCaptcha_id: item.reCaptcha_id,
      site_key: item.site_key,
      secret_key: item.secret_key,
    }));

    res.status(200).json(decryptedReCaptchas);
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
});
app.delete(
  "/reCaptcha/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const reCaptchas = await ReCaptcha.findOneAndDelete({
        reCaptcha_id: req.params.id,
      });
      if (!reCaptchas) {
        return res
          .status(400)
          .json({ success: false, message: "Data not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Data deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/reCaptcha/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const { site_key, secret_key } = req.body;
      const id = req.params.id;

      // Encrypt the keys before saving them
      const encryptedSiteKey = site_key;
      const encryptedSecretKey = secret_key;

      const reCaptchas = await ReCaptcha.findOneAndUpdate(
        { reCaptcha_id: id }, // Filter criteria
        {
          site_key: encryptedSiteKey,
          secret_key: encryptedSecretKey,
        }, // Updated fields
        { new: true } // Return the updated document
      );
      if (!reCaptchas) {
        return res
          .status(400)
          .json({ success: false, message: "Data not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Data updated successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//referredBy API's:---------------------------------------------------------------------------------------------
app.post(
  "/referredBy",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const existing = await ReferredBy.findOne({
        referred_name: body.referred_name,
      });
      if (existing) {
        return res
          .status(400)
          .send({ success: false, message: "Duplicate Name not allowed" });
      }
      const newReferred = await ReferredBy.create({
        referred_id: body.referred_id,
        referred_name: body.referred_name,
        referred_contact: body.referred_contact,
      });

      res.status(200).json({
        success: true,
        message: "Data added successfully",
        referred_id: newReferred.referred_id,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/referredBy",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const referredBy = await ReferredBy.find();
      res.status(200).json(referredBy);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/referredBy/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const referredBy = await ReferredBy.findOneAndDelete({
        referred_id: req.params.id,
      });
      if (!referredBy) {
        return res
          .status(400)
          .json({ success: false, message: "Name not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Data deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/referredBy/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;
      const referredBy = await ReferredBy.findOneAndUpdate(
        { referred_id: id }, // Filter criteria
        {
          referred_name: body.referred_name,
          referred_contact: body.referred_contact,
        }, // Updated fields
        { new: true } // Return the updated document
      );
      if (!referredBy) {
        return res
          .status(400)
          .json({ success: false, message: "Data not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Data updated successfully",
        referredBy,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//savePDFDrive API's:---------------------------------------------------------------------------------------------
app.post(
  "/savePDFDrive",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const newId =
        "IMW-" + String(Math.floor(Math.random() * 100000)).padStart(5, "0");
      // Parse the key_file string from the frontend into a JSON object
      const keyFileString = body.key_file;

      // Clean up escape sequences (like `\\n`) if needed
      const formattedKeyFile = keyFileString.replace(/\\n/g, "\n");

      const newPDFDrive = await SavePDFDrive.create({
        pdfdrive_id: newId,
        key_file: formattedKeyFile,
        folder_id: body.folder_id,
      });

      res.status(200).json({
        success: true,
        message: "Data added successfully",
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/savePDFDrive",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const newPDFDrive = await SavePDFDrive.find();
      const decryptedKeys = newPDFDrive.map((item) => ({
        pdfdrive_id: item.pdfdrive_id,
        key_file: item.key_file,
        folder_id: item.folder_id,
      }));
      res.status(200).json(decryptedKeys);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/savePDFDrive/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const newPDFDrive = await SavePDFDrive.findOneAndDelete({
        pdfdrive_id: req.params.id,
      });
      if (!newPDFDrive) {
        return res
          .status(400)
          .json({ success: false, message: "Data not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Data deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/savePDFDrive/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const id = req.params.id;
      const { key_file, folder_id } = req.body;

      // Clean up escape sequences (like `\\n`) if needed
      const formattedKeyFile = key_file.replace(/\\n/g, "\n");

      // Fetch the current PDFDrive record
      const currentPDFDrive = await SavePDFDrive.findOne({ pdfdrive_id: id });
      if (!currentPDFDrive) {
        return res
          .status(400)
          .json({ success: false, message: "Data not found" });
      }

      // Compare the current key_file with the new one
      const currentKeyFile = currentPDFDrive.key_file;

      // Only update if key_file has changed or if the folder_id is different
      if (
        currentKeyFile === formattedKeyFile &&
        currentPDFDrive.folder_id === folder_id
      ) {
        return res.status(200).json({
          success: false,
          message: "No changes detected, data not updated.",
        });
      }

      // Prepare update object
      const updateFields = {};
      if (currentKeyFile !== formattedKeyFile) {
        updateFields.key_file = formattedKeyFile; // Only update if changed
      }
      if (currentPDFDrive.folder_id !== folder_id) {
        updateFields.folder_id = folder_id; // Only update if changed
      }

      // Perform the update
      const updatedPDFDrive = await SavePDFDrive.findOneAndUpdate(
        { pdfdrive_id: id }, // Filter criteria
        updateFields, // Updated fields
        { new: true } // Return the updated document
      );

      return res.status(200).json({
        success: true,
        message: "Data updated successfully",
        updatedPDFDrive,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//role API's:---------------------------------------------------------------------------------------------
app.post("/role", authenticateToken, authorizeToken, async function (req, res) {
  try {
    const body = req.body;
    // Check if the role name already exists
    const existingRole = await Role.findOne({ role_name: body.role_name });
    if (existingRole) {
      return res
        .status(400)
        .send({ success: false, message: "Duplicate Role not allowed" });
    }

    // Create the new role
    const newRole = await Role.create({
      role_id: body.newRoleId,
      role_name: body.role_name,
    });

    res.status(200).json({
      success: true,
      message: "Role added successfully",
      role_id: newRole.role_id,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
});
app.get("/role", authenticateToken, authorizeToken, async function (req, res) {
  try {
    const role = await Role.find().sort({ created_at: -1 }); // Sort by created_at in descending order
    res.status(200).json(role);
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
});
app.delete(
  "/role/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const role = await Role.findOneAndDelete({ role_id: req.params.id });
      if (!role) {
        return res
          .status(400)
          .json({ success: false, message: "Role not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Role deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/role/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;
      const role = await Role.findOneAndUpdate(
        { role_id: id }, // Filter criteria
        { role_name: body.role_name }, // Updated fields
        { new: true } // Return the updated document
      );
      if (!role) {
        return res
          .status(400)
          .json({ success: false, message: "Role not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Role updated successfully", role });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//Invoice Status API's:---------------------------------------------------------------------------------------------
app.post(
  "/invoice_status",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      // Check if the role name already exists
      const existing = await InvoiceStatus.findOne({
        invoice_status: body.invoice_status,
      });
      if (existing) {
        return res.status(400).send({
          success: false,
          message: "Duplicate Invoice Status not allowed",
        });
      }
      const newInvoice = await InvoiceStatus.create({
        invoice_id: body.invoice_id,
        invoice_status: body.invoice_status,
      });

      res.status(200).json({
        success: true,
        message: "Invoice Status added successfully",
        invoice_id: newInvoice.invoice_id,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/invoice_status",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const invoice = await InvoiceStatus.find();
      res.status(200).json(invoice);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/invoice_status/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const invoice = await InvoiceStatus.findOneAndDelete({
        invoice_id: req.params.id,
      });
      if (!invoice) {
        return res
          .status(400)
          .json({ success: false, message: "Invoice Status not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Invoice Status deleted successfully",
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/invoice_status/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;
      const invoice = await InvoiceStatus.findOneAndUpdate(
        { invoice_id: id }, // Filter criteria
        { invoice_status: body.invoice_status }, // Updated fields
        { new: true } // Return the updated document
      );
      if (!invoice) {
        return res
          .status(400)
          .json({ success: false, message: "Invoice Status not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Invoice Status updated successfully",
        invoice,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//Currency API's:---------------------------------------------------------------------------------------------
app.post(
  "/currency",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      // Check if the role name already exists
      const existing = await Currency.findOne({
        currency_name: body.currency_name,
      });
      if (existing) {
        return res
          .status(400)
          .send({ success: false, message: "Duplicate Currency not allowed" });
      }
      const newCurrency = await Currency.create({
        currency_id: body.currency_id,
        currency_name: body.currency_name,
      });

      res.status(200).json({
        success: true,
        message: "Currency added successfully",
        currency_id: newCurrency.currency_id,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/currency",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const currency = await Currency.find();
      res.status(200).json(currency);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/currency/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const currency = await Currency.findOneAndDelete({
        currency_id: req.params.id,
      });
      if (!currency) {
        return res
          .status(400)
          .json({ success: false, message: "Currency not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Currency deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/currency/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;
      const currency = await Currency.findOneAndUpdate(
        { currency_id: id }, // Filter criteria
        { currency_name: body.currency_name }, // Updated fields
        { new: true } // Return the updated document
      );
      if (!currency) {
        return res
          .status(400)
          .json({ success: false, message: "Currency not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Currency updated successfully",
        currency,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//Expected Length Of Stay API's:---------------------------------------------------------------------------------------------
app.post(
  "/lengthofstay",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      // Check if the role name already exists
      const existing = await LengthOfStay.findOne({
        lengthOfStay: body.lengthOfStay,
      });
      if (existing) {
        return res
          .status(400)
          .send({ success: false, message: "Duplicate not allowed" });
      }
      const newData = await LengthOfStay.create({
        id: body.id,
        lengthOfStay: body.lengthOfStay,
      });

      res.status(200).json({
        success: true,
        message: "New data added successfully",
        id: newData.id,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/lengthofstay",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const newData = await LengthOfStay.find();
      res.status(200).json(newData);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/lengthofstay/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const fnd = await LengthOfStay.findOneAndDelete({ id: req.params.id });
      if (!fnd) {
        return res
          .status(400)
          .json({ success: false, message: "Data not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Data deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/lengthofstay/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;

      // Exclude current id from duplicate check
      const existing = await LengthOfStay.findOne({
        lengthOfStay: body.lengthOfStay,
        id: { $ne: id },
      });
      if (existing) {
        return res
          .status(400)
          .send({ success: false, message: "Duplicate not allowed" });
      }

      const fnd = await LengthOfStay.findOneAndUpdate(
        { id: id }, // Filter criteria
        { lengthOfStay: body.lengthOfStay }, // Updated fields
        { new: true } // Return the updated document
      );
      if (!fnd) {
        return res
          .status(400)
          .json({ success: false, message: "Data not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Data updated successfully", fnd });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//Embassy API's:---------------------------------------------------------------------------------------------
app.post(
  "/embassy",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;

      const existing = await NearByIndianEmbassy.findOne({
        country: body.country,
        embassy: body.embassy,
      });

      if (existing) {
        return res
          .status(400)
          .send({ success: false, message: "Duplicate embassy not allowed" });
      }

      const newData = await NearByIndianEmbassy.create({
        id: body.id,
        country: body.country,
        embassy: body.embassy,
      });

      res.status(200).json({
        success: true,
        message: "Embassy added successfully",
        id: newData.id,
      });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/embassy",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const allData = await NearByIndianEmbassy.find();
      res.status(200).json(allData);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/embassy/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const fnd = await NearByIndianEmbassy.findOneAndDelete({
        id: req.params.id,
      });
      if (!fnd) {
        return res
          .status(400)
          .json({ success: false, message: "Embassy not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Embassy deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/embassy/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;

      // Exclude current id from duplicate check
      const existing = await NearByIndianEmbassy.findOne({
        country: body.country,
        embassy: body.embassy,
        id: { $ne: id },
      });

      if (existing) {
        return res
          .status(400)
          .send({ success: false, message: "Duplicate embassy not allowed" });
      }

      const fnd = await NearByIndianEmbassy.findOneAndUpdate(
        { id: id },
        { country: body.country, embassy: body.embassy },
        { new: true }
      );

      if (!fnd) {
        return res
          .status(400)
          .json({ success: false, message: "Embassy not found" });
      }

      return res
        .status(200)
        .json({ success: true, message: "Embassy updated successfully", fnd });
    } catch (error) {
      console.error(error); // Optional: log for debugging
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//Payment Mode API's:---------------------------------------------------------------------------------------------
app.post(
  "/payment_mode",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      // Check if the role name already exists
      const existing = await PaymentMode.findOne({
        paymentmode_name: body.paymentmode_name,
      });
      if (existing) {
        return res.status(400).send({
          success: false,
          message: "Duplicate Payment mode not allowed",
        });
      }
      const newPayment = await PaymentMode.create({
        paymentmode_id: body.paymentmode_id,
        paymentmode_name: body.paymentmode_name,
      });

      res.status(200).json({
        success: true,
        message: "Payment mode added successfully",
        paymentmode_id: newPayment.paymentmode_id,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/payment_mode",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const payment_mode = await PaymentMode.find();
      res.status(200).json(payment_mode);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/payment_mode/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const payment_mode = await PaymentMode.findOneAndDelete({
        paymentmode_id: req.params.id,
      });
      if (!payment_mode) {
        return res
          .status(400)
          .json({ success: false, message: "Payment mode not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Payment mode deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/payment_mode/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;
      const payment_mode = await PaymentMode.findOneAndUpdate(
        { paymentmode_id: id }, // Filter criteria
        { paymentmode_name: body.paymentmode_name }, // Updated fields
        { new: true } // Return the updated document
      );
      if (!payment_mode) {
        return res
          .status(400)
          .json({ success: false, message: "Payment mode not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Payment mode updated successfully",
        payment_mode,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//Invoice Address API's:---------------------------------------------------------------------------------------------
app.post(
  "/invoice_address_bank",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      // // Check if the role name already exists
      // const existing = await InvoiceAddressBank.findOne({ currency_name: body.currency_name });
      // if (existing) {
      //   return res
      //     .status(400)
      //     .send({ success: false, message: "Duplicate Currency not allowed" });
      // }
      const newAddressBank = await InvoiceAddressBank.create({
        invoice_address_bank_id: body.invoice_address_bank_id,
        tax_reg_adrress: body.tax_reg_adrress,
        invoice_reg_adrress: body.invoice_reg_adrress,
        corporate_adrress: body.corporate_adrress,
        bank_detail: body.bank_detail,
        service_invoice: body.service_invoice,
        SAC_HSN_Code: body.SAC_HSN_Code,
        complaint_detail: body.complaint_detail,
        CGST: body.CGST,
        SGST: body.SGST,
        IGST: body.IGST,
        service_state: body.service_state,
        state_code: body.state_code,
        GST_No: body.GST_No,
      });

      res.status(200).json({
        success: true,
        message: "Invoice Address & Bank added successfully",
        invoice_address_bank_id: newAddressBank.invoice_address_bank_id,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/invoice_address_bank",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const addressBank = await InvoiceAddressBank.find();
      res.status(200).json(addressBank);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/invoice_address_bank/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const addressBank = await InvoiceAddressBank.findOneAndDelete({
        invoice_address_bank_id: req.params.id,
      });
      if (!addressBank) {
        return res.status(400).json({
          success: false,
          message: "Invoice Address & Bank not found",
        });
      }
      return res.status(200).json({
        success: true,
        message: "Invoice Address & Bank deleted successfully",
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/invoice_address_bank/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;
      const addressBank = await InvoiceAddressBank.findOneAndUpdate(
        { invoice_address_bank_id: id }, // Filter criteria
        {
          tax_reg_adrress: body.tax_reg_adrress,
          invoice_reg_adrress: body.invoice_reg_adrress,
          corporate_adrress: body.corporate_adrress,
          bank_detail: body.bank_detail,
          service_invoice: body.service_invoice,
          SAC_HSN_Code: body.SAC_HSN_Code,
          complaint_detail: body.complaint_detail,
          CGST: body.CGST,
          SGST: body.SGST,
          IGST: body.IGST,
          service_state: body.service_state,
          state_code: body.state_code,
          GST_No: body.GST_No,
        }, // Updated fields
        { new: true } // Return the updated document
      );
      if (!addressBank) {
        return res.status(400).json({
          success: false,
          message: "Invoice Address & Bank not found",
        });
      }
      return res.status(200).json({
        success: true,
        message: "Invoice Address & Bank updated successfully",
        addressBank,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//Invoice Attendant API's:---------------------------------------------------------------------------------------------
app.post(
  "/invoices_attendant",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;

      // Validate required fields
      if (!body.patient_name) {
        return res.status(400).json({
          success: false,
          message: "Please Select Patient Name First!",
        });
      }

      // Fetch the latest invoice from the database
      const latestInvoice = await InvoiceAttendant.findOne({})
        .sort({ unique_invoice_no: -1 }) // Sort by unique_invoice_no in descending order
        .lean(); // Get a plain JavaScript object

      // Determine the next unique invoice number
      const nextInvoiceNumber = latestInvoice?.unique_invoice_no
        ? String(parseInt(latestInvoice.unique_invoice_no, 10) + 1).padStart(
          3,
          "0"
        )
        : "001"; // Start with '001' if no invoice exists

      const invoiceData = {
        unique_invoice_no: nextInvoiceNumber,
        patient_id: body.patient_id ?? "",
        unique_id: body.unique_id ?? "",
        patient_name: body.patient_name ?? "",
        patient_department: body.patient_department ?? "",
        patient_gender: body.patient_gender ?? "",
        patient_age: body.patient_age ?? "",
        contact_person_name: body.contact_person_name ?? "",
        contact_person_mobile: body.contact_person_mobile ?? "",
        patient_country: body.patient_country ?? "",
        patient_mobile: body.patient_mobile ?? "",
        patient_email: body.patient_email ?? "",
        assign_to: body.assign_to ?? "",
        patient_dob: body.patient_dob ?? "",
        patient_status: body.patient_status ?? "",
        patient_address: body.patient_address ?? "",
        patient_passport_number: body.patient_passport_number ?? "",
        patient_passport_photo: body.patient_passport_photo ?? [],
        patient_visa_number: body.patient_visa_number ?? "",
        patient_visa_photo: body.patient_visa_photo ?? [],
        patient_upload_photo: body.patient_upload_photo ?? [],
        assistant_comment: body.assistant_comment ?? [],
        assigned_history: body.assigned_history ?? [],
        patient_weight: body.patient_weight ?? "",
        patient_height: body.patient_height ?? "",
        patient_month: body.patient_month ?? "",
        relation: body.relation ?? "Self",
        fromDate: body.fromDate ?? "",
        referredBy: body.referredBy ?? "IMW",
        location: body.location ?? [],
        start_date: body.start_date ?? "",
        end_date: body.end_date ?? "",
        invoice_amount: body.invoice_amount ?? "",
        currency: body.currency ?? "",
        attendant_invoice_status: body.attendant_invoice_status ?? "",
        service_state: body.service_state ?? "",
        mode_of_payment: body.mode_of_payment ?? "",
        fee: body.fee ?? "",
        discount: body.discount ?? "",
        total: body.total ?? "",
        GST_amount: body.GST_amount ?? "",
        note: body.note ?? "",
        attendant: body.attendant ?? "",
      };

      const invoice = await InvoiceAttendant.create(invoiceData);

      return res.status(200).json({
        success: true,
        message: "New Invoice added successfully",
        data: invoice,
      });
    } catch (error) {
      console.error("Error in /invoices_attendant:", {
        error: error.message,
        body: req.body,
      });
      return res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
    }
  }
);
app.get(
  "/invoices_attendant",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const invoices_attendant = await InvoiceAttendant.find();
      res.status(200).json(invoices_attendant);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/invoices_attendant/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;

      // Update the record in the InvoiceAttendant model
      const invoice = await InvoiceAttendant.findOneAndUpdate(
        { unique_id: id }, // Filter criteria
        {
          unique_invoice_no: body.unique_invoice_no || "",
          patient_id: body.patient_id || "",
          unique_id: body.unique_id || "",
          patient_name: body.patient_name || "",
          patient_department: body.patient_department || "",
          patient_gender: body.patient_gender || "",
          patient_age: body.patient_age || "",
          contact_person_name: body.contact_person_name || "",
          contact_person_mobile: body.contact_person_mobile || "",
          patient_country: body.patient_country || "",
          patient_mobile: body.patient_mobile || "",
          patient_email: body.patient_email || "",
          assign_to: body.assign_to || "",
          patient_dob: body.patient_dob || "",
          patient_status: body.patient_status || "",
          patient_address: body.patient_address || "",
          patient_passport_number: body.patient_passport_number || "",
          patient_passport_photo: body.patient_passport_photo || [],
          patient_visa_number: body.patient_visa_number || "",
          patient_visa_photo: body.patient_visa_photo || [],
          patient_upload_photo: body.patient_upload_photo || [],
          assistant_comment: body.assistant_comment || [],
          assigned_history: body.assigned_history || [],
          patient_weight: body.patient_weight || "",
          patient_height: body.patient_height || "",
          patient_month: body.patient_month || "",
          relation: body.relation || "Self",
          fromDate: body.fromDate || "",
          referredBy: body.referredBy || "IMW",

          location: body.location || [],
          start_date: body.start_date || "",
          end_date: body.end_date || "",
          invoice_amount: body.invoice_amount || "",
          currency: body.currency || "",
          attendant_invoice_status: body.attendant_invoice_status || "",
          service_state: body.service_state || "",
          mode_of_payment: body.mode_of_payment || "",
          fee: body.fee || "",
          discount: body.discount || "",
          total: body.total || "",
          GST_amount: body.GST_amount || "",
          note: body.note || "",
          attendant: body.attendant || "",
        },
        { new: true } // Return the updated document
      );

      if (!invoice) {
        return res.status(400).json({
          success: false,
          message: "Invoice Attendant not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Invoice Attendant updated successfully",
        data: invoice,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
    }
  }
);

//gender API's:---------------------------------------------------------------------------------------------
app.post(
  "/gender",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      // Check if the gender name already exists
      const existingGender = await Gender.findOne({
        gender_name: body.gender_name,
      });
      if (existingGender) {
        return res
          .status(400)
          .send({ success: false, message: "Duplicate Gender not allowed" });
      }

      // Create the new gender
      const newGender = await Gender.create({
        gender_id: body.newGenderId,
        gender_name: body.gender_name,
      });

      res.status(200).json({
        success: true,
        message: "Gender added successfully",
        gender_id: newGender.gender_id,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/gender",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const gender = await Gender.find();
      res.status(200).json(gender);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/gender/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const gender = await Gender.findOneAndDelete({
        gender_id: req.params.id,
      });
      if (!gender) {
        return res
          .status(400)
          .json({ success: false, message: "Gender not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Gender deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/gender/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;

      const existingGender = await Gender.findOne({
        gender_name: body.gender_name,
      });
      if (existingGender) {
        return res
          .status(400)
          .json({ success: false, message: "Gender Name already exists" });
      }

      const gender = await Gender.findOneAndUpdate(
        { gender_id: id }, // Filter criteria
        { gender_name: body.gender_name }, // Updated fields
        { new: true } // Return the updated document
      );
      if (!gender) {
        return res
          .status(400)
          .json({ success: false, message: "Gender not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Gender updated successfully",
        gender,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//age API's:---------------------------------------------------------------------------------------------
app.post("/age", authenticateToken, authorizeToken, async function (req, res) {
  try {
    const body = req.body;

    // Create the new age
    const newAge = await Age.create({
      age_id: body.newAgeId,
      year: body.year,
      month: body.month,
    });

    res.status(200).json({
      success: true,
      message: "Age added successfully",
      age_id: newAge.age_id,
    });
  } catch (error) {
    console.error("Error creating age:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
});
app.get("/age", authenticateToken, authorizeToken, async function (req, res) {
  try {
    const age = await Age.find();
    res.status(200).json(age);
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
});
app.delete(
  "/age/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const age = await Age.findOneAndDelete({ age_id: req.params.id });
      if (!age) {
        return res
          .status(400)
          .json({ success: false, message: "Age not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Age deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/age/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;
      const age = await Age.findOneAndUpdate(
        { age_id: id }, // Filter criteria
        {
          year: body.year,
          month: body.month,
        }, // Updated fields
        { new: true } // Options: Return the updated document
      );
      if (!age) {
        return res
          .status(400)
          .json({ success: false, message: "Age not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Age updated successfully", age });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//Release API's:---------------------------------------------------------------------------------------------
app.post(
  "/release",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;

      // Create the new Release
      const newRelease = await Release.create({
        release_id: body.release_id,
        dateOfRelease: body.dateOfRelease,
        version: body.version.trim(),
      });

      res.status(200).json({
        success: true,
        message: "Release added successfully",
        age_id: newRelease.release_id,
      });
    } catch (error) {
      console.error("Error creating Release:", error);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/release",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const release = await Release.find();
      res.status(200).json(release);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/release/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const release = await Release.findOneAndDelete({
        release_id: req.params.id,
      });
      if (!release) {
        return res
          .status(400)
          .json({ success: false, message: "Release not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Release deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/release/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;
      const release = await Release.findOneAndUpdate(
        { release_id: id }, // Filter criteria
        {
          dateOfRelease: body.dateOfRelease,
          version: body.version.trim(),
        }, // Updated fields
        { new: true } // Options: Return the updated document
      );
      if (!release) {
        return res
          .status(400)
          .json({ success: false, message: "Release not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Release updated successfully",
        release,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//FAQ-Menu API's:---------------------------------------------------------------------------------------------
app.post("/faq", authenticateToken, authorizeToken, async function (req, res) {
  try {
    const body = req.body;

    const existingFAQMenu = await FAQ_Menu.findOne({ faq_name: body.faq_name });
    if (existingFAQMenu) {
      return res
        .status(400)
        .json({ success: false, message: "Duplicate FAQ Menu not allowed" });
    }
    // Create the new FAQ
    const newFAQ = await FAQ_Menu.create({
      faq_id: body.newFaqId,
      faq_name: body.faq_name,
    });

    res.status(200).json({
      success: true,
      message: "FAQ-Menu added successfully",
      faq_id: newFAQ.faq_id,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
});
app.get("/faq", authenticateToken, authorizeToken, async function (req, res) {
  try {
    const faq = await FAQ_Menu.find();
    res.status(200).json(faq);
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
});
app.delete(
  "/faq/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      // Find and delete the FAQ_Menu document
      const faq = await FAQ_Menu.findOneAndDelete({ faq_id: req.params.id });

      if (!faq) {
        return res
          .status(400)
          .json({ success: false, message: "FAQ-Menu not found" });
      }

      // Delete related documents in FAQ_Category table if faq_id matches
      await FAQ_Category.deleteMany({ faq_id: req.params.id });

      return res.status(200).json({
        success: true,
        message: "FAQ-Menu and related categories deleted successfully",
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

// Modify the update API endpoint for FAQ_Menu to trigger updates in other tables
app.put(
  "/faq/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;

      let foundDuplicate = await FAQ_Menu.findOne({ faq_name: body.faq_name });
      if (foundDuplicate)
        return res
          .status(400)
          .json({ success: false, message: "Duplicate FAQ Menu not allowed" });

      const faq = await FAQ_Menu.findOneAndUpdate(
        { faq_id: id }, // Filter criteria
        { faq_name: body.faq_name },
        { new: true } // Return the updated document
      );
      if (!faq) {
        return res
          .status(400)
          .json({ success: false, message: "FAQ-Menu not found" });
      }

      // Update faq_name in FAQ_Category table if it exists
      await FAQ_Category.updateMany(
        { faq_id: id },
        { faq_name: body.faq_name }
      );

      return res
        .status(200)
        .json({ success: true, message: "FAQ-Menu updated successfully", faq });
    } catch (error) {
      console.error(error);

      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//FAQ-Categories API's:----------------------------------------------------------------------------------------------------
app.post(
  "/categories",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;

      // Check if the FAQ category already exists
      const faq = await FAQ_Category.findOne({ faq_name: body.faq_name });

      // Check if FAQ_Menu exists with given faq_name
      const fnd = await FAQ_Menu.findOne({ faq_name: body.faq_name });

      if (!fnd) {
        return res.status(400).json({
          success: false,
          message: "FAQ Menu with the given name not found",
        });
      }

      if (faq) {
        // Check for duplicates within the categories array
        const duplicateCategory = faq.categories.find((category) =>
          body.categories.some(
            (newCategory) =>
              newCategory.category_name === category.category_name
          )
        );

        if (duplicateCategory) {
          return res.status(400).json({
            success: false,
            message: "Duplicate Category Name not allowed",
          });
        }
      }

      // Create the new category
      const createdCategory = await FAQ_Category.create({
        category_id: body.category_id,
        categories: body.categories,
        faq_name: body.faq_name,
        faq_id: fnd.faq_id,
      });

      return res.status(200).json({
        success: true,
        message: "FAQ Category added successfully",
        category: createdCategory,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

app.get(
  "/categories",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const categories = await FAQ_Category.find();
      res.status(200).json(categories);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/categories/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const categories = await FAQ_Category.findOneAndDelete({
        category_id: req.params.id,
      });
      if (!categories) {
        return res
          .status(404)
          .json({ success: false, message: "FAQ-Category not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "FAQ-Category deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/categories/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;

      // Perform the categoris update
      const categories = await FAQ_Category.findOneAndUpdate(
        { category_id: id }, // Filter criteria
        { faq_name: body.faq_name, categories: body.categories }, // Updated fields
        { new: true } // Return the updated document
      );

      if (!categories) {
        return res
          .status(400)
          .json({ success: false, message: "Categories not found" });
      }

      return res.status(200).json({
        success: true,
        message: "Categories updated successfully",
        categories,
      });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//status API's:---------------------------------------------------------------------------------------------
app.post(
  "/status",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;

      // Create the new status
      const newStatus = await Status.create({
        status_id: body.newStatusId,
        status_name: body.status_name,
        hex_code: body.hex_code,
      });

      res.status(200).json({
        success: true,
        message: "Status added successfully",
        status_id: newStatus.status_id,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/status",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const status = await Status.find();
      res.status(200).json(status);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/status/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      console.log(req.params.id);
      const status = await Status.findOneAndDelete({
        status_id: req.params.id,
      });
      if (!status) {
        return res
          .status(400)
          .json({ success: false, message: "Status not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Status deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/status/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      console.log(body);
      const id = req.params.id;
      const status = await Status.findOneAndUpdate(
        { status_id: id }, // Filter criteria
        {
          status_name: body.status_name,
          hex_code: body.hex_code,
        },
        { new: true } // Return the updated document
      );
      if (!status) {
        return res
          .status(400)
          .json({ success: false, message: "Status not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Status updated successfully",
        status,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//access_status API's:-------------------------------------------------------------------------------------------------
app.post(
  "/access",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const existing = await Access_Status.findOne({
        access_name: body.access_name,
      });
      if (existing) {
        return res.status(400).send({
          success: false,
          message: "Duplicate Access Status not allowed",
        });
      }

      const newAccess = await Access_Status.create({
        access_id: body.access_id,
        access_name: body.access_name,
      });

      res.status(200).json({
        success: true,
        message: "Access Status added successfully",
        access_id: newAccess.access_id,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/access",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const access = await Access_Status.find();
      res.status(200).json(access);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/access/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const access = await Access_Status.findOneAndDelete({
        access_id: req.params.id,
      });
      if (!access) {
        return res
          .status(400)
          .json({ success: false, message: "Access Status not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Access Status deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/access/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;
      const access = await Access_Status.findOneAndUpdate(
        { access_id: id }, // Filter criteria
        { access_name: body.access_name }, // Updated fields
        { new: true } // Return the updated document
      );
      if (!access) {
        return res
          .status(400)
          .json({ success: false, message: "Access Status not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Access Status updated successfully",
        access,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//account_status API's:-------------------------------------------------------------------------------------------------
app.post(
  "/account",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;

      const existing = await Account_Status.findOne({
        account_name: body.account_name,
      });
      if (existing) {
        return res.status(400).send({
          success: false,
          message: "Duplicate Account Status not allowed",
        });
      }

      const newAccount = await Account_Status.create({
        account_id: body.account_id,
        account_name: body.account_name,
      });

      res.status(200).json({
        success: true,
        message: "Account Status added successfully",
        account_id: newAccount.account_id,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/account",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const account = await Account_Status.find();
      res.status(200).json(account);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete("/account/:id", async function (req, res) {
  try {
    const account = await Account_Status.findOneAndDelete({
      account_id: req.params.id,
    });
    if (!account) {
      return res
        .status(400)
        .json({ success: false, message: "Account_Status not found" });
    }
    return res
      .status(200)
      .json({ success: true, message: "Account_Status deleted successfully" });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
});
app.put(
  "/account/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;
      const account = await Account_Status.findOneAndUpdate(
        { account_id: id }, // Filter criteria
        { account_name: body.account_name }, // Updated fields
        { new: true } // Return the updated document
      );
      if (!account) {
        return res
          .status(400)
          .json({ success: false, message: "Account_Status not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Account_Status updated successfully",
        account,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//job_title API's:-------------------------------------------------------------------------------------------------
app.post("/job", authenticateToken, authorizeToken, async function (req, res) {
  try {
    const body = req.body;

    const existing = await Job_Title.findOne({ job_name: body.job_name });
    if (existing) {
      return res
        .status(400)
        .send({ success: false, message: "Duplicate Job_Title not allowed" });
    }

    const newJob = await Job_Title.create({
      job_id: body.newJobId,
      job_name: body.job_name,
    });

    res.status(200).json({
      success: true,
      message: "Job_Title added successfully",
      job_id: newJob.job_id,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
});
app.get("/job", authenticateToken, authorizeToken, async function (req, res) {
  try {
    const job = await Job_Title.find();
    res.status(200).json(job);
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
});
app.delete(
  "/job/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const job = await Job_Title.findOneAndDelete({ job_id: req.params.id });
      if (!job) {
        return res
          .status(400)
          .json({ success: false, message: "Job_Title not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Job_Title deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/job/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;

      const existing = await Job_Title.findOne({ job_name: body.job_name });
      if (existing) {
        return res
          .status(400)
          .json({ success: false, message: "Job Title already exists" });
      }

      const job = await Job_Title.findOneAndUpdate(
        { job_id: id }, // Filter criteria
        { job_name: body.job_name }, // Updated fields
        { new: true } // Return the updated document
      );
      if (!job) {
        return res
          .status(400)
          .json({ success: false, message: "Job_Title not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Job_Title updated successfully",
        job,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//pick_drop_points API's:-------------------------------------------------------------------------------------------------
app.post("/pick", authenticateToken, authorizeToken, async function (req, res) {
  try {
    const body = req.body;

    const existing = await Pick_Drop_Points.findOne({ points: body.points });
    if (existing) {
      return res
        .status(400)
        .send({ success: false, message: "Duplicate Pick Points not allowed" });
    }

    const newPick = await Pick_Drop_Points.create({
      pickdrop_id: body.pickdrop_id,
      points: body.points,
      address: body.address,
      gps_location: body.gps_location,
    });

    res.status(200).json({
      success: true,
      message: "Pick Points added successfully",
      pickdrop_id: newPick.pickdrop_id,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
});
app.get("/pick", authenticateToken, authorizeToken, async function (req, res) {
  try {
    const pick = await Pick_Drop_Points.find();
    res.status(200).json(pick);
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
});
app.delete(
  "/pick/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const pick = await Pick_Drop_Points.findOneAndDelete({
        pickdrop_id: req.params.id,
      });
      if (!pick) {
        return res
          .status(400)
          .json({ success: false, message: "Pick Points not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Pick Points deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/pick/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;

      const pick = await Pick_Drop_Points.findOneAndUpdate(
        { pickdrop_id: id }, // Filter criteria
        {
          points: body.points,
          gps_location: body.gps_location,
          address: body.address,
        }, // Updated fields
        { new: true } // Return the updated document
      );

      if (!pick) {
        return res
          .status(400)
          .json({ success: false, message: "Pick Points not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Pick Points updated successfully",
        pick,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//invoice_year_range API's:-------------------------------------------------------------------------------------------------
app.post(
  "/invoice_year_range",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;

      const existing = await InvoiceYearRange.findOne({
        invoice_year_range: body.invoice_year_range,
      });
      if (existing) {
        return res.status(400).send({
          success: false,
          message: "Duplicate Invoice Year Range not allowed",
        });
      }

      const newInvoiceYear = await InvoiceYearRange.create({
        invoice_year_id: body.invoice_year_id,
        invoice_year_range: body.invoice_year_range,
        invoice_end_year_range: body.invoice_end_year_range,
      });

      res.status(200).json({
        success: true,
        message: "Invoice Year Range added successfully",
        invoice_year_id: newInvoiceYear.invoice_year_id,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/invoice_year_range",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const invoiceYearRange = await InvoiceYearRange.find();
      res.status(200).json(invoiceYearRange);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/invoice_year_range/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const pick = await InvoiceYearRange.findOneAndDelete({
        invoice_year_id: req.params.id,
      });
      if (!pick) {
        return res
          .status(400)
          .json({ success: false, message: "Invoice Year Range not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Invoice Year Range deleted successfully",
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/invoice_year_range/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;

      const pick = await InvoiceYearRange.findOneAndUpdate(
        { invoice_year_id: id }, // Filter criteria
        {
          invoice_year_range: body.invoice_year_range,
          invoice_end_year_range: body.invoice_end_year_range,
        }, // Updated fields
        { new: true } // Return the updated document
      );

      if (!pick) {
        return res
          .status(400)
          .json({ success: false, message: "Invoice Year Range not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Invoice Year Range updated successfully",
        pick,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//hospitals API's:-------------------------------------------------------------------------------------------------
// Define the absolute path to the upload directory
const uploadDirectory = path.join(
  __dirname,
  "..",
  "..",
  "my-app",
  "upload",
  "hospital_logos"
);

// Ensure the upload directory exists
if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, { recursive: true });
}

const storage1 = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(uploadDirectory); // Create path with hospital name
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const hospitalName = req.body.hospital_name; // Extract hospital name from request body
    const ext = path.extname(file.originalname); // Extract file extension
    const filename = hospitalName + ext; // Combine hospital name and extension
    cb(null, filename);
  },
});
const upload1 = multer({ storage: storage1 }).single("hospital_logo1"); // Updated field name to match frontend

app.post(
  "/hospital",
  authenticateToken,
  authorizeToken,
  upload1,
  async function (req, res) {
    try {
      const body = req.body;
      const hospitalName = body.hospital_name;
      const ext = req.file ? path.extname(req.file.originalname) : ""; // Get file extension only if file exists
      const hospitalLogoPath = req.file
        ? "upload/hospital_logos/" + hospitalName + ext
        : ""; // Set path or empty string if no fil

      const existing = await Hospital.findOne({ hospital_name: hospitalName });
      if (existing) {
        return res.status(400).send({
          success: false,
          message: "Duplicate Hospital Name not allowed",
        });
      }

      const newHospital = await Hospital.create({
        hospital_id: body.hospital_id,
        hospital_name: hospitalName,
        hospital_address: body.hospital_address,
        hospital_email: JSON.parse(body.hospital_email), // Parse JSON arrays
        hospital_mobile: JSON.parse(body.hospital_mobile), // Parse JSON arrays
        hospital_website: body.hospital_website,
        hospital_contact: body.hospital_contact,
        hospital_logo: hospitalLogoPath,
      });

      res.status(200).json({
        success: true,
        message: "Hospital added successfully",
        hospital_id: newHospital.hospital_id,
      });
    } catch (error) {
      console.error("Server Error:", error);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

app.get(
  "/hospital",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const hospital1 = await Hospital.find();
      const hospital = hospital1.reverse();
      res.status(200).json(hospital);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/hospital/:id",
  authenticateToken,
  authorizeToken,
  upload1,
  async function (req, res) {
    try {
      const hospital = await Hospital.findOneAndDelete({
        hospital_id: req.params.id,
      });
      if (!hospital) {
        return res
          .status(400)
          .json({ success: false, message: "Hospital not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Hospital deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/hospital/:id",
  authenticateToken,
  authorizeToken,
  upload1,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;

      const hospitalName = body.hospital_name;
      const ext = req.file ? path.extname(req.file.originalname) : "";

      // Check if hospital name already exists, excluding the current hospital being updated
      const existing = await Hospital.findOne({
        hospital_name: hospitalName,
        hospital_id: { $ne: id },
      });
      if (existing) {
        return res
          .status(400)
          .json({ success: false, message: "Hospital Name already exists" });
      }

      // Build the update object
      const updateData = {
        hospital_name: hospitalName,
        hospital_address: body.hospital_address,
        hospital_email: JSON.parse(body.hospital_email || "[]"), // Parse JSON arrays or default to empty array
        hospital_mobile: JSON.parse(body.hospital_mobile || "[]"), // Parse JSON arrays or default to empty array
        hospital_website: body.hospital_website,
        hospital_contact: body.hospital_contact,
      };

      // Conditionally add hospital_logo to the update object
      if (req.file) {
        updateData.hospital_logo = `upload/hospital_logos/${hospitalName}${ext}`;
      } else {
        // Optionally, you might want to keep the existing logo path if no new file is uploaded
        const existingHospital = await Hospital.findOne({ hospital_id: id });
        if (existingHospital) {
          updateData.hospital_logo = existingHospital.hospital_logo;
        }
      }

      const updatedHospital = await Hospital.findOneAndUpdate(
        { hospital_id: id },
        updateData,
        { new: true }
      );

      if (!updatedHospital) {
        return res
          .status(400)
          .json({ success: false, message: "Hospital not found" });
      }

      return res.status(200).json({
        success: true,
        message: "Hospital updated successfully",
        hospital: updatedHospital,
      });
    } catch (error) {
      console.error("Update Error:", error);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//Company API's:-------------------------------------------------------------------------------------------------
app.post(
  "/company",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;

      // Check if a company with the same name already exists
      const existing = await Company.findOne({
        company_name: body.company_name,
      });
      if (existing) {
        return res.status(400).send({
          success: false,
          message: "Duplicate Company Name not allowed",
        });
      }

      // Create a new company entry
      const newCompany = await Company.create({
        company_id: body.company_id,
        company_name: body.company_name,
        company_address: body.company_address,
        company_email: body.company_email, // Already an array
        company_mobile: body.company_mobile, // Already an array
        company_whatsapp: body.company_whatsapp, // Already an array
        company_website: body.company_website,
        company_contact: body.company_contact,
      });

      res.status(200).json({
        success: true,
        message: "Company added successfully",
        company_id: newCompany.company_id,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

app.get(
  "/company",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const company = await Company.find();
      res.status(200).json(company);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/company/:id",
  authenticateToken,
  authorizeToken,
  upload1,
  async function (req, res) {
    try {
      const company = await Company.findOneAndDelete({
        company_id: req.params.id,
      });
      if (!company) {
        return res
          .status(400)
          .json({ success: false, message: "Company not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Company deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/company/:id",
  authenticateToken,
  authorizeToken,
  upload1,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;

      // Check if a company with the same name exists, excluding the current company being updated
      const existing = await Company.findOne({
        company_name: body.company_name,
        company_id: { $ne: id },
      });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: "Company Name already exists",
        });
      }

      // Build the update object directly using the request body
      const updateData = {
        company_name: body.company_name,
        company_address: body.company_address,
        company_email: body.company_email, // Already an array
        company_mobile: body.company_mobile, // Already an array
        company_whatsapp: body.company_whatsapp, // Already an array
        company_website: body.company_website,
        company_contact: body.company_contact,
      };

      // Perform the update operation
      const updatedCompany = await Company.findOneAndUpdate(
        { company_id: id },
        updateData,
        { new: true }
      );

      if (!updatedCompany) {
        return res.status(400).json({
          success: false,
          message: "Company not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Company updated successfully",
        company: updatedCompany,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }
);

//........................................................ CONFIGURATION ........................................................................................
// mail template API's:------------------------------------------------------------------------------------------------
app.post(
  "/mailtemplate",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;

      const existing = await Mail_Template.findOne({
        mailtemplate_subject: body.mailtemplate_subject,
      });
      if (existing) {
        return res
          .status(400)
          .send({ success: false, message: "Duplicate Subject not allowed" });
      }

      const newMailTemplate = await Mail_Template.create({
        mailtemplate_id: body.mailtemplate_id,
        mailtemplate_subject: body.mailtemplate_subject,
        mailtemplate_paragraph: body.mailtemplate_paragraph,
      });

      res.status(200).json({
        success: true,
        message: "Mail Template added successfully",
        mailtemplate_id: newMailTemplate.mailtemplate_id,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/mailtemplate",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const mailtemplate = await Mail_Template.find();
      res.status(200).json(mailtemplate);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/mailtemplate/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const mailtemplate = await Mail_Template.findOneAndDelete({
        mailtemplate_id: req.params.id,
      });
      if (!mailtemplate) {
        return res
          .status(400)
          .json({ success: false, message: "Mail Template not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Mail Template deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/mailtemplate/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;

      const mailtemplate = await Mail_Template.findOneAndUpdate(
        { mailtemplate_id: id }, // Filter criteria
        {
          mailtemplate_subject: body.mailtemplate_subject,
          mailtemplate_paragraph: body.mailtemplate_paragraph,
          // mailtemplate_date: body.mailtemplate_date,
          date_modified: body.date_modified,
        }, // Updated fields
        { new: true } // Return the updated document
      );
      if (!mailtemplate) {
        return res
          .status(400)
          .json({ success: false, message: "Mail Template not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Mail Template updated successfully",
        mailtemplate,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

// mail setting API's:------------------------------------------------------------------------------------------------
app.get(
  "/mailsetting",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const mailtsetting = await Mail_Setting.find();
      res.status(200).json(mailtsetting);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/mailsetting",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;

      const mailtsetting = await Mail_Setting.updateOne(
        {
          mailsetting_hostname: body.mailsetting_hostname,
          mailsetting_connection: body.mailsetting_connection,
          mailsetting_username: body.mailsetting_username,
          mailsetting_port: body.mailsetting_port,
          mailsetting_password: body.mailsetting_password,
          mailsetting_sender: body.mailsetting_sender,
        } // Updated fields
      );
      if (!mailtsetting) {
        return res
          .status(400)
          .json({ success: false, message: "Mail Setting not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Outgoing Mail Setting updated successfully",
        mailtsetting,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/mailincomingsetting",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const mailincomingsetting = await Mail_Icoming_Setting.find();
      res.status(200).json(mailincomingsetting);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/mailincomingsetting",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;

      const mailincomingsetting = await Mail_Icoming_Setting.updateOne(
        {
          mailsetting1_hostname: body.mailsetting1_hostname,
          mailsetting1_connection: body.mailsetting1_connection,
          mailsetting1_username: body.mailsetting1_username,
          mailsetting1_port: body.mailsetting1_port,
          mailsetting1_password: body.mailsetting1_password,
          mailsetting1_sender: body.mailsetting1_sender,
        } // Updated fields
      );
      if (!mailincomingsetting) {
        return res
          .status(400)
          .json({ success: false, message: "Mail Setting not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Incoming Mail Setting updated successfully",
        mailincomingsetting,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

// mail template API's:------------------------------------------------------------------------------------------------
app.post(
  "/mailtemplate",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;

      console.log(body);
      const existing = await Mail_Template.findOne({
        mailtemplate_subject: body.mailtemplate_subject,
      });
      if (existing) {
        return res
          .status(400)
          .send({ success: false, message: "Duplicate Subject not allowed" });
      }

      const newMailTemplate = await Mail_Template.create({
        mailtemplate_id: body.mailtemplate_id,
        mailtemplate_subject: body.mailtemplate_subject,
        mailtemplate_paragraph: body.mailtemplate_paragraph,
        date_modified: body.date_modified,
      });

      res.status(200).json({
        success: true,
        message: "Mail Template added successfully",
        mailtemplate_id: newMailTemplate.mailtemplate_id,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/mailtemplate",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const mailtemplate = await Mail_Template.find();
      res.status(200).json(mailtemplate);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/mailtemplate/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const mailtemplate = await Mail_Template.findOneAndDelete({
        mailtemplate_id: req.params.id,
      });
      if (!mailtemplate) {
        return res
          .status(400)
          .json({ success: false, message: "Mail Template not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Mail Template deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/mailtemplate/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;

      const id = req.params.id;

      // Check if the mail template with the updated subject already exists
      const existing = await Mail_Template.findOne({
        mailtemplate_subject: body.mailtemplate_subject,
      });
      if (existing && existing._id != id) {
        // Ensure the existing template is not the one being updated
        return res.status(400).json({
          success: false,
          message: "Mail Template with this subject already exists",
        });
      }

      // Update the mail template
      const mailtemplate = await Mail_Template.findOneAndUpdate(
        { mailtemplate_id: id }, // Filter criteria
        {
          mailtemplate_subject: body.mailtemplate_subject,
          mailtemplate_paragraph: body.mailtemplate_paragraph,
          mailtemplate_date: body.mailtemplate_date,
          date_modified: Date.now(), // Corrected syntax for date modification
        },
        { new: true } // Return the updated document
      );

      // Check if the template was found and updated
      if (!mailtemplate) {
        return res
          .status(400)
          .json({ success: false, message: "Mail Template not found" });
      }

      // Send success response with updated mail template
      return res.status(200).json({
        success: true,
        message: "Mail Template updated successfully",
        mailtemplate,
      });
    } catch (error) {
      console.error(error); // Log the actual error for debugging
      return res.status(500).json({
        success: false,
        message: "An error occurred while updating the Mail Template",
      });
    }
  }
);
// mail test API's:------------------------------------------------------------------------------------------------
const uploadDirectory8 = path.join(
  __dirname,
  "..",
  "..",
  "my-app",
  "upload",
  "assigned"
);

if (!fs.existsSync(uploadDirectory8)) {
  fs.mkdirSync(uploadDirectory8, { recursive: true });
}

const storage8 = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDirectory8);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + "-" + Date.now() + ext);
  },
});

const upload8 = multer({ storage: storage8 }).array("patient_files", 10); // Adjust max file count as needed

app.post(
  "/testMail",
  authenticateToken,
  authorizeToken,
  upload8,
  async function (req, res) {
    try {
      const newUser = req.body;
      const files = req.files || []; // Default to an empty array if files are not present

      // Create an array for attachments
      const attachments = [];

      // Process files only if they are truthy (exist and contain data)
      if (files.length > 0) {
        for (const file of files) {
          if (file.mimetype === "application/pdf") {
            attachments.push({
              filename: file.originalname,
              path: file.path,
            });
          } else if (file.mimetype.startsWith("image/")) {
            const pdfDoc = new PDFDocuments();
            const imagePdfPath = path.join(uploadDirectory8, "image.pdf");
            pdfDoc.pipe(fs.createWriteStream(imagePdfPath));
            pdfDoc
              .addPage()
              .image(file.path, { fit: [500, 500], align: "center" });
            pdfDoc.end();

            // Wait until PDF is created
            await new Promise((resolve) => pdfDoc.on("end", resolve));

            attachments.push({
              filename: "image.pdf",
              path: imagePdfPath,
            });
          }
        }
      }
      const mailSettings = await findMailSettings();
      const fndMail = mailSettings[0];
      const transporter = await createTransporter();

      // const mailOptions = {
      //   from: `${fndMail.mailsetting_sender} ${newUser.mailtemplate_subject} ${fndMail.mailsetting_username}`,
      //   to: newUser.test_mail_email,
      //   subject: newUser.mailtemplate_subject,
      //   html: newUser.mailtemplate_paragraph,
      //   attachments: attachments.length > 0 ? attachments : undefined, // Only include attachments if they exist
      // };

      // // Send email
      // transporter.sendMail(mailOptions, (error, info) => {
      //   if (error) {
      //     return res.status(400).json({
      //       success: false,
      //       message: "Email not sent",
      //       error: error.message,
      //     });
      //   } else {
      //     res
      //       .status(200)
      //       .json({ success: true, message: "Email Sent Successfully!" });
      //   }
      // });

      // Gmail API se bhejna
      const emailResp = await sendEmail({
        from: `${fndMail.mailsetting_sender} <${fndMail.mailsetting_username}>`,
        to: newUser.test_mail_email,
        subject: newUser.mailtemplate_subject,
        html: newUser.mailtemplate_paragraph,
        text: "Hello, please respond to this email.",
        attachments: attachments.length > 0 ? attachments : undefined,
      });

      return res.status(200).json({
        success: true,
        message: "Email Sent Successfully!",
        gmailResponse: emailResp, // Gmail API ka response bhi mil jayega
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "An error occurred while sending the email",
        error: error.message,
      });
    }
  }
);

// SMS setting API's:------------------------------------------------------------------------------------------------
app.post(
  "/smssetting",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id =
        "IMW-" + String(Math.floor(Math.random() * 100000)).padStart(5, "0");

      const newSMSSetting = await SMS_Setting.create({
        smssetting_id: id,
        smssetting_SMPPversion: body.smssetting_SMPPversion || "",
        smssetting_ServerHostName: body.smssetting_ServerHostName || "",
        smssetting_APIKey: body.smssetting_APIKey || "",
        smssetting_sender: body.smssetting_sender || "",
      });

      res.status(200).json({
        success: true,
        message: "SMS Setting added successfully",
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/smssetting",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const smssetting = await SMS_Setting.find();
      res.status(200).json(smssetting);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/smssetting/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const smssetting = await SMS_Setting.findOneAndDelete({
        smssetting_id: req.params.id,
      });
      if (!smssetting) {
        return res
          .status(400)
          .json({ success: false, message: "SMS Setting not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "SMS Setting deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/smssetting/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;

      const smssetting = await SMS_Setting.findOneAndUpdate(
        { smssetting_id: id }, // Filter criteria
        {
          smssetting_SMPPversion: body.smssetting_SMPPversion || "",
          smssetting_ServerHostName: body.smssetting_ServerHostName || "",
          smssetting_APIKey: body.smssetting_APIKey || "",
          smssetting_sender: body.smssetting_sender || "",
        }, // Updated fields
        { new: true } // Return the updated document
      );
      if (!smssetting) {
        return res
          .status(400)
          .json({ success: false, message: "SMS Setting not found" });
      }
      return res.status(200).json({
        success: true,
        message: "SMS Setting updated successfully",
        smssetting,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

app.post(
  "/sms_test",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;

      // Check if the mobile number is provided in the request body
      if (!body.mobile) {
        return res
          .status(400)
          .json({ success: false, message: "Mobile Number is required" });
      }

      // OTP verification starts here
      const sms_temp = await SMS_Template.find();
      const subjectSMS = "Login OTP";

      const smsLogin = sms_temp.find((template) =>
        template.smstemplate_subject.startsWith(subjectSMS)
      );
      const sms_setting = await SMS_Setting.find();

      // Generate OTP
      const OTP = Math.floor(100000 + Math.random() * 900000); // Generate a 6-digit OTP
      const formattedOTP = `${OTP}`; // Define the OTP format as a string

      // Data for SMS template replacement
      const userDatas = {
        otp: formattedOTP,
      };

      // Function to replace placeholders with actual values in the SMS template
      const replacePlaceholders = (template, data) => {
        let replacedTemplate = template;
        Object.entries(data).forEach(([key, value]) => {
          const placeholder = `{{ ${key} }}`;
          replacedTemplate = replacedTemplate.replace(
            new RegExp(placeholder, "g"),
            value
          );
        });
        return replacedTemplate;
      };

      // Replace placeholders in SMS template
      let replacedSMSTemplate = replacePlaceholders(
        smsLogin.smstemplate_paragraph,
        userDatas
      );
      // Clean up the SMS template (remove HTML tags, handle newlines, etc.)
      replacedSMSTemplate = replacedSMSTemplate
        .replace(/<\/p>/g, "\n\n") // Add two new lines after each </p>
        .replace(/<\/?[^>]+(>|$)/g, "") // Remove all HTML tags
        .replace(/&nbsp;/g, " "); // Replace HTML space entities with regular spaces

      // Validate phone number: Allow only 10 digits
      const isPhoneNumber = /^\d{10}$/.test(body.mobile); // Check for a 10-digit mobile number
      if (!isPhoneNumber) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid Mobile Number" });
      }
      const existPhone = await UserOTP.findOne({ user_mobile: body.mobile });

      if (existPhone) {
        await UserOTP.findByIdAndUpdate(existPhone._id, { user_otp: OTP });
      } else {
        await UserOTP.create({ user_mobile: body.mobile, user_otp: OTP });
      }

      // Sending OTP via Textlocal
      const apiKey = sms_setting[0].smssetting_APIKey; // Textlocal API Key
      const sender = sms_setting[0].smssetting_sender; // Sender ID from Textlocal
      const textlocalUrl = "https://api.textlocal.in/send/"; // Textlocal SMS API endpoint

      // Send OTP via SMS
      const response = await axios.post(textlocalUrl, null, {
        params: {
          apiKey,
          numbers: `${body.mobile}`, // Ensure this is correct
          message: replacedSMSTemplate,
          sender,
        },
      });
      if (response.data.status === "success") {
        return res.status(200).json({
          success: true,
          message: `OTP sent successfully to your mobile number: '+91${body.mobile}'`,
        });
      } else {
        return res.status(400).json({
          success: false,
          message: "Failed to send OTP via SMS",
        });
      }
    } catch (error) {
      console.log(error);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

// SMS template API's:------------------------------------------------------------------------------------------------
app.post(
  "/smstemplate",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;

      const existing = await SMS_Template.findOne({
        smstemplate_subject: body.smstemplate_subject,
      });
      if (existing) {
        return res
          .status(400)
          .send({ success: false, message: "Duplicate Subject not allowed" });
      }

      const newSMSTemplate = await SMS_Template.create({
        smstemplate_id: body.smstemplate_id,
        smstemplate_subject: body.smstemplate_subject,
        smstemplate_paragraph: body.smstemplate_paragraph,
      });

      res.status(200).json({
        success: true,
        message: "SMS Template added successfully",
        smstemplate_id: newSMSTemplate.smstemplate_id,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/smstemplate",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const smstemplate = await SMS_Template.find();
      res.status(200).json(smstemplate);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/smstemplate/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const smstemplate = await SMS_Template.findOneAndDelete({
        smstemplate_id: req.params.id,
      });
      if (!smstemplate) {
        return res
          .status(400)
          .json({ success: false, message: "SMS Template not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "SMS Template deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/smstemplate/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;

      const existing = await SMS_Template.findOne({
        smstemplate_subject: body.smstemplate_subject,
      });
      // if (existing) {
      //   return res
      //     .status(400)
      //     .json({ success: false, message: "SMS Template already exists" });
      // }

      const smstemplate = await SMS_Template.findOneAndUpdate(
        { smstemplate_id: id }, // Filter criteria
        {
          smstemplate_subject: body.smstemplate_subject,
          smstemplate_paragraph: body.smstemplate_paragraph,
          date_modified: body.date_modified,
        }, // Updated fields
        { new: true } // Return the updated document
      );
      if (!smstemplate) {
        return res
          .status(400)
          .json({ success: false, message: "SMS Template not found" });
      }
      return res.status(200).json({
        success: true,
        message: "SMS Template updated successfully",
        smstemplate,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

// Doctype API's:------------------------------------------------------------------------------------------------
app.post(
  "/doctype",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;

      const existing = await Doctype.findOne({
        doctype_filetype: body.doctype_filetype,
      });
      if (existing) {
        return res
          .status(400)
          .send({ success: false, message: "Duplicate FileType not allowed" });
      }

      const newDoctype = await Doctype.create({
        doctype_id: body.doctype_id,
        doctype_filetype: body.doctype_filetype,
        doctype_filesize: body.doctype_filesize,
      });

      res.status(200).json({
        success: true,
        message: "Doctype added successfully",
        doctype_id: newDoctype.doctype_id,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.get(
  "/doctype",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const doctype = await Doctype.find();
      res.status(200).json(doctype);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/doctype/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const doctype = await Doctype.findOneAndDelete({
        doctype_id: req.params.id,
      });
      if (!doctype) {
        return res
          .status(400)
          .json({ success: false, message: "Doctype not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Doctype deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/doctype/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const body = req.body;
      const id = req.params.id;

      const existing = await Doctype.findOne({
        doctype_filetype: body.doctype_filetype,
        doctype_filesize: body.doctype_filesize,
      });

      if (existing) {
        return res
          .status(400)
          .json({ success: false, message: "Please update your data" });
      }

      const doctype = await Doctype.findOneAndUpdate(
        { doctype_id: id }, // Filter criteria
        {
          doctype_filetype: body.doctype_filetype,
          doctype_filesize: body.doctype_filesize,
        }, // Updated fields
        { new: true } // Return the updated document
      );
      if (!doctype) {
        return res
          .status(400)
          .json({ success: false, message: "Doctype not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Doctype updated successfully",
        doctype,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

// Logo API's:------------------------------------------------------------------------------------------------
// Define the absolute path to the upload directory
const uploadDirectory3 = path.join(
  __dirname,
  "..",
  "..",
  "my-app",
  "upload",
  "logo"
);

// Ensure the upload directory exists
if (!fs.existsSync(uploadDirectory3)) {
  fs.mkdirSync(uploadDirectory3, { recursive: true });
}

const storage3 = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(uploadDirectory3);
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + Date.now() + ext);
  },
});

const upload3 = multer({ storage: storage3 }).fields([
  { name: "navlogo", maxCount: 1 },
  { name: "titlelogo", maxCount: 1 },
]);

app.post(
  "/logo",
  authenticateToken,
  authorizeToken,
  upload3,
  async (req, res) => {
    try {
      const { body, files } = req;
      const navLogo = files["navlogo"][0]; // Accessing the uploaded nav_logo file
      const titleLogo = files["titlelogo"][0]; // Accessing the uploaded title_logo file

      // Assuming Logo is your mongoose model
      const newLogo = await Logo.create({
        navlogo: "upload/logo/" + navLogo.filename,
        titlelogo: "upload/logo/" + titleLogo.filename,
      });

      res.status(200).json({
        success: true,
        message: "Logo added successfully",
      });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

app.get("/logo", async (req, res) => {
  try {
    const logos = await Logo.find();
    res.status(200).json(logos);
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
});
app.put(
  "/logo",
  authenticateToken,
  authorizeToken,
  upload3,
  async (req, res) => {
    try {
      const { body, files } = req;

      // Get the ID of the logo to update
      const id = await Logo.findOne(); // Assuming you're retrieving only one logo
      if (!id) {
        return res
          .status(404)
          .json({ success: false, message: "Logo not found" });
      }

      // Access uploaded files or use existing values from the body
      const navLogo = files["navlogo"] ? files["navlogo"][0] : null;
      const titleLogo = files["titlelogo"] ? files["titlelogo"][0] : null;

      // Define variables for updated logo fields
      let updatedNavLogo = body.navlogo;
      let updatedTitleLogo = body.titlelogo;

      // Check if new files are uploaded, update filenames accordingly
      if (navLogo) {
        updatedNavLogo = "upload/logo/" + navLogo.filename;
      }
      if (titleLogo) {
        updatedTitleLogo = "upload/logo/" + titleLogo.filename;
      }

      // Update the logo in the database
      const updatedLogo = await Logo.findByIdAndUpdate(
        id._id,
        {
          navlogo: updatedNavLogo,
          titlelogo: updatedTitleLogo,
        },
        { new: true }
      );

      res.status(200).json({
        success: true,
        message: "Logo updated successfully",
        data: updatedLogo,
      });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

//........................................................ MANAGE USERS ........................................................................................

// Define the absolute path to the upload directory
const uploadDirectory1 = path.join(
  __dirname,
  "..",
  "..",
  "my-app",
  "upload",
  "profile_pictures"
);

// Ensure the upload directory exists
if (!fs.existsSync(uploadDirectory1)) {
  fs.mkdirSync(uploadDirectory1, { recursive: true });
}

const storage2 = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(uploadDirectory1); // Create path with hospital name
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const filename = file.originalname; // Format: userName_YYYY-MM-DD.ext
    cb(null, filename);
  },
});
const upload2 = multer({ storage: storage2 }).single("user_photo"); // Updated field name to match frontend
app.post(
  "/userData",
  authenticateToken,
  authorizeToken,
  upload2,
  async function (req, res) {
    try {
      // Extracting data from request body
      const userData = req.body;
      const userName = userData.user_name;

      let userPhoto = "";
      // Check if a file was uploaded
      if (req.file) {
        userPhoto = `upload/profile_pictures/${req.file.originalname}`;
      }

      const token = jwt.sign(
        { user_email: userData.user_email, user_role: userData.user_role },
        jwt_key
      );

      // Checking if user with the same email OR mobile already exists
      const existingUser = await UserData.findOne({
        $or: [
          { user_email: userData.user_email },
          { user_mobile: userData.user_mobile },
        ],
      });

      if (existingUser) {
        let message = "User already exists";

        if (existingUser.user_email === userData.user_email) {
          message = "User email already exists";
        } else if (existingUser.user_mobile === userData.user_mobile) {
          message = "User mobile already exists";
        }

        return res.status(400).json({ success: false, message });
      } else {
        // Creating a new user object
        const newUser = new UserData({
          user_id: userData.user_id,
          user_name: userData.user_name,
          user_email: userData.user_email,
          user_password: userData.user_password || "",
          user_mobile: userData.user_mobile,
          user_jobtitle: userData.user_jobtitle,
          user_company: userData.user_company,
          user_address: userData.user_address,
          user_photo: userPhoto,
          user_role: userData.user_role,
          attendant: userData.attendant,
          user_account: userData.user_account,
          user_access: userData.user_access,
          emailToken: token,
          isVerified: false,
          login_sessions: userData.login_sessions || [],
        });

        //  Creating transporter using async function
        const transporter = await createTransporter();

        // start
        //Mail_Template:---------------------------
        const mail_template = await Mail_Template.find();
        const subject = "CRM Account Created";

        const mailActivation = mail_template.find((template) =>
          template.mailtemplate_subject.startsWith(subject)
        );

        const mailSettings = await findMailSettings();
        const fndMail = mailSettings[0];

        // Sample data with actual values
        const userDatas = {
          user: userData.user_name || "",
          email_id: userData.user_email || "",
          mobile_number: userData.user_mobile || "",
          activation_link:
            `<a href="http://${req.headers.host}/user/login" style="background-color: #343a40; color: white; padding: 10px 20px; text-align: center; text-decoration: none; display: inline-block; border-radius: 6px; border: none; cursor: pointer; font-size: 16px;">Create Password</a>` ||
            "",
        };
        // Function to replace placeholders with actual values
        const replacePlaceholders = (template, data) => {
          let replacedTemplate = template;
          Object.entries(data).forEach(([key, value]) => {
            const placeholder = `{{ ${key} }}`;
            replacedTemplate = replacedTemplate.replace(
              new RegExp(placeholder, "g"),
              value
            );
          });
          return replacedTemplate;
        };

        // Replace placeholders with actual values in subject and body
        const replacedSubject = replacePlaceholders(
          mailActivation.mailtemplate_subject,
          userDatas
        );
        const replacedTemplate = replacePlaceholders(
          mailActivation.mailtemplate_paragraph,
          userDatas
        );
        // ---------------------------
        // Gmail API Mail Send
        // ---------------------------
        try {
          await sendEmail({
            from: `${fndMail.mailsetting_sender} ${mailActivation.mailtemplate_subject} ${fndMail.mailsetting_username}`,
            to: userData.user_email,
            subject: replacedSubject,
            html: replacedTemplate,
            text: "Welcome to CRM!",
            // attachments: [] // agar future me chahiye to yaha add kar dena
          });

          await newUser.save();

          res.status(200).json({
            success: true,
            message: `Account has been created and e-mail has been sent to ${userData.user_email}`,
            token: token,
          });
        } catch (err) {
          console.error("Email error:", err);
          return res
            .status(400)
            .json({ success: false, message: "Email not sent" });
        }
      }
    } catch (error) {
      // Handling errors
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
// GET endpoint to redirect to login page with user_email
app.get("/user/login", async function (req, res) {
  try {
    // Redirect to passwordCreation with token (email will be fetched on the frontend)
    res.redirect(`https://www.imwcrm.in/passwordCreation`);
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
});

// GET endpoint to verify user email
app.get("/user/verify-email", async function (req, res) {
  try {
    const emailToken = req.query.token;
    const user = await UserData.findOne({ emailToken: emailToken });

    if (!user || user.isVerified) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid or already verified token" });
    }

    user.isVerified = true;
    user.user_account = "ACTIVE";
    user.user_access = "ENABLED";

    await user.save();
    res.redirect(`https://www.imwcrm.in/password/${user.user_id}`);
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
});

// POST endpoint to add password for a user
app.post("/addPassword", async function (req, res) {
  try {
    const { user_mobile, password } = req.body.formData; // Extracting user mobile and password from request body

    // Check if the mobile number is provided in the request body
    if (!user_mobile) {
      return res
        .status(400)
        .json({ success: false, message: "User mobile or email is required" });
    }

    // Check if the password is provided in the request body
    if (!password) {
      return res
        .status(400)
        .json({ success: false, message: "Pin is required" });
    }
    passwordStore = password;

    const transporter = await createTransporter();

    // Mail_Template:---------------------------
    const mail_template = await Mail_Template.find();
    const subject = "CRM Password Verification OTP";

    const mailLogin = mail_template.find((template) =>
      template.mailtemplate_subject.startsWith(subject)
    );

    const sms_temp = await SMS_Template.find();
    const sms_setting = await SMS_Setting.find();
    const subjectSMS = "Login OTP";

    const smsLogin = sms_temp.find((template) =>
      template.smstemplate_subject.startsWith(subjectSMS)
    );

    const mailSettings = await findMailSettings();
    const fndMail = mailSettings[0];

    // Get the input value and trim spaces from the phone number
    const inputValue = user_mobile.trim();
    const sanitizedPhoneNumber = inputValue.replace(/\s+/g, "");

    // Check if formData is an email or a phone number
    const isEmail = /\S+@\S+\.\S+/.test(user_mobile);
    const isPhoneNumber = /^\+\d{1,3}\d{10}$/.test(sanitizedPhoneNumber); // No space after country code

    // Find newUser based on email or mobile
    let newUser;
    if (isEmail) {
      newUser = await UserData.findOne({ user_email: user_mobile });
    } else if (isPhoneNumber) {
      newUser = await UserData.findOne({ user_mobile: sanitizedPhoneNumber });
    }

    if (!newUser) {
      return res
        .status(400)
        .json({ success: false, message: "Incorrect Email or Phone Number" });
    }

    // Generate OTP
    const OTP = Math.floor(100000 + Math.random() * 900000);
    const formattedOTP = `${OTP}`; // Define the OTP format
    if (isEmail) {
      // Sample data with actual values
      const userDatas = {
        user: newUser.user_name,
        otp: formattedOTP,
      };

      // Function to replace placeholders with actual values
      const replacePlaceholders = (template, data) => {
        let replacedTemplate = template;
        Object.entries(data).forEach(([key, value]) => {
          const placeholder = `{{ ${key} }}`;
          replacedTemplate = replacedTemplate.replace(
            new RegExp(placeholder, "g"),
            value
          );
        });
        return replacedTemplate;
      };

      // Replace placeholders with actual values
      const replacedTemplate = replacePlaceholders(
        mailLogin.mailtemplate_paragraph,
        userDatas
      );

      const existEmail = await PasswordOTPverification.findOne({
        user_email: user_mobile,
      });

      // Additional validation: Check if access_status is enabled
      if (existEmail && newUser.user_access !== "ENABLED") {
        return res.status(400).json({
          success: false,
          message: "Access Status is not Enabled for this Email",
        });
      }

      if (existEmail) {
        // Update existing OTP data
        await PasswordOTPverification.findByIdAndUpdate(existEmail._id, {
          user_otp: OTP,
        });
      } else {
        // Save new OTP data
        await PasswordOTPverification.create({
          user_email: user_mobile,
          user_otp: OTP,
        });
      }

      // const mailOptions = {
      //   from: `${fndMail.mailsetting_sender} ${mailLogin.mailtemplate_subject} ${fndMail.mailsetting_username}`,
      //   to: newUser.user_email,
      //   subject: mailLogin.mailtemplate_subject,
      //   html: replacedTemplate, // Use the replaced template as HTML content
      // };

      // // Send email
      // transporter.sendMail(mailOptions, (error, info) => {
      //   if (error) {
      //     console.error("Email error:", error); // Log any error that occurs during email sending
      //     return res
      //       .status(400)
      //       .json({ success: false, message: "Email not sent" });
      //   } else {
      //     return res.status(200).json({
      //       success: true,
      //       message: `OTP sent successfully at your email id: ${newUser.user_email}`,
      //       email: newUser.user_email,
      //     });
      //   }
      // });
      try {
        // Gmail API se mail bhejo
        const emailResp = await sendEmail({
          from: `${fndMail.mailsetting_sender} ${mailLogin.mailtemplate_subject} ${fndMail.mailsetting_username}`,
          to: newUser.user_email,
          subject: mailLogin.mailtemplate_subject,
          html: replacedTemplate,
          text: "Hello, please respond to this email.",
          // attachments: []  // agar attachments chahiye toh yaha add karo
        });

        return res.status(200).json({
          success: true,
          message: `OTP sent successfully at your email id: ${newUser.user_email}`,
          email: newUser.user_email,
          gmailResponse: emailResp,
        });
      } catch (error) {
        console.error("Email error:", error);
        return res.status(400).json({
          success: false,
          message: "Email not sent",
          error: error.message,
        });
      }
    } else if (isPhoneNumber) {
      // Data for SMS template replacement
      const userDatas = {
        user: newUser.user_name,
        otp: formattedOTP,
      };

      // Function to replace placeholders with actual values in the SMS template
      const replacePlaceholders = (template, data) => {
        let replacedTemplate = template;
        Object.entries(data).forEach(([key, value]) => {
          const placeholder = `{{ ${key} }}`;
          replacedTemplate = replacedTemplate.replace(
            new RegExp(placeholder, "g"),
            value
          );
        });
        return replacedTemplate;
      };

      // Replace placeholders in SMS template
      let replacedSMSTemplate = replacePlaceholders(
        smsLogin.smstemplate_paragraph,
        userDatas
      );

      // Clean up the SMS template (remove HTML tags, handle newlines, etc.)
      replacedSMSTemplate = replacedSMSTemplate
        .replace(/<\/p>/g, "\n\n") // Add two new lines after each </p>
        .replace(/<\/?[^>]+(>|$)/g, "") // Remove all HTML tags
        .replace(/&nbsp;/g, " "); // Replace HTML space entities with regular spaces

      // Check if user already exists in PasswordOTPverification collection
      const existPhone = await PasswordOTPverification.findOne({
        user_mobile: newUser.user_mobile,
      });

      if (existPhone && newUser.user_access !== "ENABLED") {
        return res.status(400).json({
          success: false,
          message: "Access Status is not Enabled for this Phone Number",
        });
      }

      if (existPhone) {
        await PasswordOTPverification.findByIdAndUpdate(existPhone._id, {
          user_otp: OTP,
        });
      } else {
        await PasswordOTPverification.create({
          user_mobile: user_mobile,
          user_otp: OTP,
        });
      }

      // Sending OTP via Textlocal
      const apiKey = sms_setting[0].smssetting_APIKey; // Your Textlocal API Key
      const sender = sms_setting[0].smssetting_sender; // Sender ID provided by Textlocal
      const textlocalUrl = "https://api.textlocal.in/send/"; // Textlocal SMS API endpoint

      try {
        const response = await axios.post(textlocalUrl, null, {
          params: {
            apiKey,
            numbers: `${user_mobile}`, // Ensure this is correct
            message: replacedSMSTemplate,
            sender,
          },
        });

        if (response.data.status === "success") {
          return res.status(200).json({
            success: true,
            message: `OTP sent successfully to your mobile number: ${user_mobile}`,
            mobile: newUser.user_mobile,
          });
        } else {
          return res.status(400).json({
            success: false,
            message: "Failed to send OTP via SMS",
          });
        }
      } catch (error) {
        console.error(
          "SMS error:",
          error.response ? error.response.data : error.message
        );
        return res.status(400).json({
          success: false,
          message: "Failed to send OTP via SMS",
        });
      }
    }
  } catch (error) {
    // Handle errors
    console.error("Error in /addPassword:", error.message || error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
});

app.put(
  "/userEdit/:id",
  authenticateToken,
  authorizeToken,
  upload2,
  async function (req, res) {
    try {
      const id = req.params.id;
      const userData = req.body;
      const userName = userData.user_name;

      // // Check if a file was uploaded
      // const ext = req.file ? path.extname(req.file.originalname) : "";

      // Find the user by ID
      const foundUser = await UserData.findOne({ user_id: id });

      if (!foundUser) {
        return res
          .status(400)
          .send({ success: false, message: "No user found" });
      }

      // 🔹 Duplicate check for email and mobile (excluding current user)
      const duplicateUser = await UserData.findOne({
        $or: [
          { user_email: userData.user_email },
          { user_mobile: userData.user_mobile },
        ],
        _id: { $ne: foundUser._id }, // exclude current user
      });

      if (duplicateUser) {
        let message = "User already exists";
        if (duplicateUser.user_email === userData.user_email) {
          message = "User email already exists";
        } else if (duplicateUser.user_mobile === userData.user_mobile) {
          message = "User mobile already exists";
        }
        return res.status(400).json({ success: false, message });
      }

      const oldUserRole = foundUser.user_role;
      const oldUserAccess = foundUser.user_access;
      const oldUserAccount = foundUser.user_account;

      // Update user data, including photo path if a file was uploaded
      const updateUser = await UserData.findOneAndUpdate(
        { _id: foundUser._id }, // Filter criteria
        {
          user_id: userData.user_id,
          user_name: userData.user_name,
          user_email: userData.user_email,
          user_password: userData.user_password || "",
          user_mobile: userData.user_mobile,
          user_jobtitle: userData.user_jobtitle,
          user_company: userData.user_company,
          user_address: userData.user_address,
          user_photo: req.file
            ? `upload/profile_pictures/${req.file.originalname}`
            : foundUser.user_photo, // Use existing photo if no file was uploaded
          user_role: userData.user_role,
          attendant: userData.attendant,
          user_account: userData.user_account,
          user_access: userData.user_access,
          login_sessions: userData.login_sessions || [],
        },
        { new: true }
      );

      // Sending Mail Using Noidmailer Starts:***************************************************************************************

      // Check if any of the specified fields have changed
      const hasUserRoleChanged = oldUserRole !== userData.user_role;
      const hasUserAccessChanged = oldUserAccess !== userData.user_access;
      const hasUserAccountChanged = oldUserAccount !== userData.user_account;

      // Send email using Nodemailer if any of the fields have changed
      if (hasUserRoleChanged || hasUserAccessChanged || hasUserAccountChanged) {
        //Saved to the NOTIFICATIONS array starts*****************************************
        if (userData.generatedBy && userData.generatedBy !== "") {
          const generateId = () => {
            return (
              "IMW-" +
              String(Math.floor(Math.random() * 100000)).padStart(5, "0")
            );
          };
          const newNotificationsId = generateId();

          const newNotifications = new Notification({
            notification_id: newNotificationsId,
            title: "IMW CRM User Role Change",
            description: `This is to inform you that the admin has changed your role. Your current roles ${userData.user_role}.`,
            generatedBy: userData.generatedBy,
            assign_to: userData.user_name,
            textColor: "info",
            date: new Date(),
          });
          await newNotifications.save();
        }
        //Saved to the NOTIFICATIONS array ends*****************************************

        const transporter = await createTransporter();

        // Mail_Template
        const mail_template = await Mail_Template.find();
        const subjectRole = "IMW CRM User Role Change";
        const subjectAccount = "IMW CRM Account Status";
        const subjectAccess = "IMW CRM Access Status";

        const mailRoleTemplate = mail_template.find((template) =>
          template.mailtemplate_subject.startsWith(subjectRole)
        );
        const mailAccessTemplate = mail_template.find((template) =>
          template.mailtemplate_subject.startsWith(subjectAccess)
        );
        const mailAccountTemplate = mail_template.find((template) =>
          template.mailtemplate_subject.startsWith(subjectAccount)
        );

        const mailSettings = await findMailSettings();
        const fndMail = mailSettings[0];

        // Sample data with actual values
        const userDatas1 = {
          user: foundUser.user_name || "",
          user_role: userData.user_role || "",
          user_access: userData.user_access || "",
          user_account: userData.user_account || "",
          status: userData.user_access === "DISABLED" ? "not" : "",
        };

        // Function to replace placeholders with actual values
        const replacePlaceholders = (template, data) => {
          let replacedTemplate = template;
          Object.entries(data).forEach(([key, value]) => {
            const placeholder = `{{ ${key} }}`;
            replacedTemplate = replacedTemplate.replace(
              new RegExp(placeholder, "g"),
              value
            );
          });
          return replacedTemplate;
        };

        // Replace placeholders with actual values in subject and body
        let replacedSubject;
        let replacedTemplate;

        if (hasUserRoleChanged) {
          replacedSubject = replacePlaceholders(
            mailRoleTemplate.mailtemplate_subject,
            userDatas1
          );
          replacedTemplate = replacePlaceholders(
            mailRoleTemplate.mailtemplate_paragraph,
            userDatas1
          );
        } else if (hasUserAccessChanged) {
          replacedSubject = replacePlaceholders(
            mailAccessTemplate.mailtemplate_subject,
            userDatas1
          );
          replacedTemplate = replacePlaceholders(
            mailAccessTemplate.mailtemplate_paragraph,
            userDatas1
          );
        } else if (hasUserAccountChanged) {
          replacedSubject = replacePlaceholders(
            mailAccountTemplate.mailtemplate_subject,
            userDatas1
          );
          replacedTemplate = replacePlaceholders(
            mailAccountTemplate.mailtemplate_paragraph,
            userDatas1
          );
        }

        // Sending email through Nodemailer
        const emailResp = await sendEmail({
          from: `${fndMail.mailsetting_sender} <${fndMail.mailsetting_username}>`,
          to: foundUser.user_email,
          subject: replacedSubject,
          html: replacedTemplate,
        });
      }
      // Sending Mail Using Noidmailer Ends:*****************************************************************************************

      // Sending success response
      res
        .status(200)
        .json({ success: true, message: "User data updated successfully" });
    } catch (error) {
      console.error("Error:", error);
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
//Login Session Capturing Starts:****************----------------------------------------------*************************************
app.post("/userLoginSession", async function (req, res) {
  try {
    const { email, loginTime, logoutTime } = req.body;
    // Find the user by email
    const user = await UserData.findOne({ user_email: email });

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // Update the login_sessions array by pushing the new session to the top
    user.login_sessions.unshift({ loginTime, logoutTime });

    // Save the updated user document
    await user.save();

    res.json({
      success: true,
      message: "Session updated successfully",
      data: user,
    });
  } catch (error) {
    console.log("Error updating user session:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
});
//Login Session Capturing Ends:****************----------------------------------------------***************************************

app.delete(
  "/deleteUser/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const id = req.params.id;

      // Find the user by index
      const foundUser = await UserData.findOne({ user_id: id });

      if (!foundUser) {
        return res
          .status(400)
          .send({ success: false, message: "No user found" });
      }

      // Update the user data in MongoDB
      await UserData.deleteOne({ _id: foundUser._id });

      // Sending success response
      res.status(200).json({
        success: true,
        message: "User Deleted Successfully",
        _id: foundUser._id,
      });
    } catch (error) {
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
// API: Get unread notifications count
app.get("/notificationsData", async (req, res) => {
  try {
    const notifications = await Notification.find();
    res.status(200).json(notifications);
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
});

//........................................................ NOTIFICATIONS STARTS ........................................................................................
app.get(
  "/notifications",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const notifications = await Notification.find();
      res.status(200).json(notifications);
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.delete(
  "/notifications/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const notifications = await Notification.findOneAndDelete({
        notification_id: req.params.id,
      });
      if (!notifications) {
        return res
          .status(400)
          .json({ success: false, message: "Notification not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Notification deleted successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
app.put(
  "/notifications/:id",
  authenticateToken,
  authorizeToken,
  async function (req, res) {
    try {
      const id = req.params.id;

      const notification = await Notification.findOne({ notification_id: id });

      if (!notification) {
        return res
          .status(400)
          .json({ success: false, message: "Notification not found" });
      }

      notification.isRead = true;
      await notification.save();

      return res.status(200).json({
        success: true,
        message: "Notification updated successfully",
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);
//........................................................ NOTIFICATIONS ENDS ..........................................................................................

//........................................................ TESTING DELETE STARTS ..........................................................................................
app.delete(
  "/delete-testing-data",
  authenticateToken,
  authorizeToken,
  async (req, res) => {
    try {
      // 1. Delete from User where file_name contains 'test'
      const userDeletePromise = User.deleteMany({
        file_name: { $regex: /test/i },
      });

      // 2. Delete from Patient-related collections where patient_name contains 'test'
      const patientNameCollections = [
        Patient,
        You_Assigned,
        PickDrop,
        Invitation,
        Consultation,
        Appointment,
        InvoiceAttendant,
        HospitalResponse,
      ];
      const patientNameDeletePromises = patientNameCollections.map(
        (Collection) =>
          Collection.deleteMany({
            patient_name: { $regex: /test/i },
          })
      );

      // 3. Delete from Email-related collections where hospital_name contains 'test'
      const hospitalNameCollections = [
        EmailAppointmentResponse,
        EmailInvitationResponse,
        EmailOnlineConsultationResponse,
        EmailPickDropResponse,
        EmailReportResponse,
        Email_Reply,
      ];
      const hospitalNameDeletePromises = hospitalNameCollections.map(
        (Collection) =>
          Collection.deleteMany({
            hospital_name: { $regex: /test/i },
          })
      );

      // 4. Delete from Notification where title contains 'test'
      const notificationDeletePromise = Notification.deleteMany({
        title: { $regex: /test/i },
      });

      // Execute all delete operations
      await Promise.all([
        userDeletePromise,
        ...patientNameDeletePromises,
        ...hospitalNameDeletePromises,
        notificationDeletePromise,
      ]);

      return res.status(200).json({
        success: true,
        message:
          "Testing data containing 'test' has been deleted successfully from all specified collections and fields.",
      });
    } catch (error) {
      console.error("Error deleting testing data:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error while deleting testing data",
      });
    }
  }
);
//........................................................ TESTING DELETE ENDS ..........................................................................................

// // FUNCTIONS STARTS : **************************************************************************************************

// Function to create folder if it doesn't exist
const createFolderIfNotExists = async (folderName, parentFolderId) => {
  // Check if folder exists
  const query = `name='${folderName}' and mimeType='application/vnd.google-apps.folder' and '${parentFolderId}' in parents`;
  // const res = await drive.files.list({ q: query });
  const res = await drive.files.list({
    q: query,
    fields: "files(id)",
    supportsAllDrives: true,
    includeItemsFromAllDrives: true,
  });

  if (res.data.files.length > 0) {
    // Folder already exists, return folder ID
    return res.data.files[0].id;
  }

  // Folder doesn't exist, create it
  const fileMetadata = {
    name: folderName,
    mimeType: "application/vnd.google-apps.folder",
    parents: [parentFolderId],
  };

  const folder = await drive.files.create({
    resource: fileMetadata,
    fields: "id",
    supportsAllDrives: true,
  });

  return folder.data.id; // Return new folder ID
};

// Function to check if a file with the same name exists in the folder
const checkIfFileExists = async (folderId, fileName) => {
  const query = `name='${fileName}' and '${folderId}' in parents`;
  const res = await drive.files.list({ q: query });

  // If file exists, return true, else false
  return res.data.files.length > 0;
};

// Function to upload file to Google Drive with duplicate check
const uploadFileToDrive = async (filePath, folderId, fileName) => {
  // Check if the file already exists in the folder
  const fileExists = await checkIfFileExists(folderId, fileName);

  if (fileExists) {
    console.log(
      `File ${fileName} already exists in the folder. Skipping upload.`
    );
    return null; // Return null if the file exists
  }

  const fileMetadata = {
    name: fileName,
    parents: [folderId],
  };

  const media = {
    mimeType: "application/pdf",
    body: fs.createReadStream(filePath),
  };

  const file = await drive.files.create({
    resource: fileMetadata,
    media: media,
    fields: "id",
  });

  return file.data.id; // Return uploaded file ID
};

const uploadFetchEmailFileToDrive = async (
  buffer,
  folderId,
  fileName,
  mimeType
) => {
  // ✅ Make filename unique by adding timestamp
  const uniqueFileName = `${Date.now()}-${fileName}`;

  const fileMetadata = {
    name: uniqueFileName,
    parents: [folderId],
  };

  const passthroughStream = new PassThrough();
  passthroughStream.end(buffer);

  const media = {
    mimeType: mimeType || "application/octet-stream",
    body: passthroughStream,
  };

  const file = await drive.files.create({
    resource: fileMetadata,
    media: media,
    fields: "id, name",
  });

  console.log(`✅ File uploaded: ${file.data.name}`);
  return file.data.id;
};

const upload10 = multer({ storage: multer.memoryStorage() });

// app.post('/save_pdf', upload10.single('pdf'), async (req, res) => {
//   const { patientId, patientName, patientDepartment, patientCountry, moduleName } = req.body;
//   let { hospitalName } = req.body;

//   const folderName = `${patientId}-${patientName}-${patientDepartment}-${patientCountry}`;

//   // Convert hospitalName to array if it's a string
//   if (typeof hospitalName === 'string') {
//     try {
//       hospitalName = JSON.parse(hospitalName);
//     } catch (error) {
//       hospitalName = [hospitalName];
//     }
//   }

//   try {
//     for (const hospital of hospitalName) {
//       let version = 1;
//       let fileName;
//       let fileExists = true;

//       // Check for file name conflict on Google Drive and version it
//       while (fileExists) {
//         fileName = `${moduleName} ${patientId}-${patientName}-${patientDepartment}-${patientCountry}-${version}.pdf`;

//         const driveFolderId = await createFolderIfNotExists(folderName, FOLDER_ID);
//         const patientSubfolderId = await createFolderIfNotExists('patient', driveFolderId);
//         const driveHospitalFolderId = await createFolderIfNotExists(`Send-${hospital}`, patientSubfolderId);

//         // You must implement this check (if not already): checkFileExistsInDrive(folderId, fileName)
//         const exists = await checkFileExistsInDrive(driveHospitalFolderId, fileName);
//         if (!exists) {
//           fileExists = false;

//           // Upload directly from buffer
//           const fileId = await uploadFileBufferToDrive(req.file.buffer, driveHospitalFolderId, fileName);
//           console.log(`File uploaded to Google Drive with ID: ${fileId}`);
//         } else {
//           version++;
//         }
//       }
//     }

//     res.send('PDF uploaded to Google Drive for all hospitals successfully');
//   } catch (err) {
//     console.error('Error uploading PDF to Google Drive:', err);
//     res.status(500).send('Error uploading PDF to Google Drive');
//   }
// });
app.post("/save_pdf", upload10.single("pdf"), async (req, res) => {
  const {
    patientId,
    patientName,
    patientDepartment,
    patientCountry,
    moduleName,
  } = req.body;
  let { hospitalName } = req.body;

  const folderName = `${patientId}-${patientName}-${patientDepartment}-${patientCountry}`;
  console.log("📂 Root folderName:", folderName);

  // Convert hospitalName to array if it's a string
  if (typeof hospitalName === "string") {
    try {
      hospitalName = JSON.parse(hospitalName);
    } catch (error) {
      hospitalName = [hospitalName];
    }
  }

  try {
    for (const hospital of hospitalName) {
      console.log("🏥 Current hospital:", hospital);
      let version = 1;
      let fileName;
      let fileExists = true;

      // Create necessary folders once (outside loop)
      const driveFolderId = await createFolderIfNotExists(
        folderName,
        FOLDER_ID
      );
      console.log("📁 Main folder ID:", driveFolderId);

      const patientSubfolderId = await createFolderIfNotExists(
        "patient",
        driveFolderId
      );
      console.log("📁 Subfolder 'patient' ID:", patientSubfolderId);

      const driveHospitalFolderId = await createFolderIfNotExists(
        `Send-${hospital}`,
        patientSubfolderId
      );
      console.log(
        `📁 Hospital folder 'Send-${hospital}' ID:`,
        driveHospitalFolderId
      );

      // Versioning loop
      while (fileExists) {
        fileName = `${moduleName} ${patientId}-${patientName}-${patientDepartment}-${patientCountry}-${version}.pdf`;
        console.log("🔍 Checking for file:", fileName);

        const exists = await checkFileExistsInDrive(
          driveHospitalFolderId,
          fileName
        );
        console.log(`✅ Exists? ${exists} | Version: ${version}`);

        if (!exists) {
          fileExists = false;

          const fileId = await uploadFileBufferToDrive(
            req.file.buffer,
            driveHospitalFolderId,
            fileName
          );
          console.log(`📤 Uploaded: ${fileName} | Drive File ID: ${fileId}`);
        } else {
          version++;
        }
      }
    }

    console.log("✅ All PDFs uploaded successfully");
    res.send("PDF uploaded to Google Drive for all hospitals successfully");
  } catch (err) {
    console.error("❌ Error uploading PDF to Google Drive:", err);
    res.status(500).send("Error uploading PDF to Google Drive");
  }
});

async function uploadFileBufferToDrive(buffer, folderId, fileName) {
  const fileMetadata = {
    name: fileName,
    parents: [folderId],
  };

  const media = {
    mimeType: "application/pdf",
    body: Buffer.isBuffer(buffer)
      ? require("streamifier").createReadStream(buffer)
      : buffer,
  };

  const file = await drive.files.create({
    resource: fileMetadata,
    media: media,
    fields: "id",
    supportsAllDrives: true, // 🔥 This is critical
  });

  return file.data.id;
}

async function checkFileExistsInDrive(folderId, fileNameRaw) {
  // 🔹 1. Canonicalise file name
  const fileName = fileNameRaw.trim(); // leading/trailing space हटाओ
  const safeName = fileName.replace(/'/g, "\\'"); // single quote escape

  let allFiles = [];
  let pageToken = null;

  do {
    const res = await drive.files.list({
      q: `'${folderId}' in parents and name='${safeName}' and trashed=false`,
      fields: "nextPageToken, files(id, name)",
      supportsAllDrives: true, // ✅ *must* for shared drives / shared folders
      includeItemsFromAllDrives: true, // good practice
      pageSize: 1000, // bigger page
      pageToken,
      // spaces:'drive'  // ↔︎ Try with & without if still no match
    });

    allFiles = allFiles.concat(res.data.files);
    pageToken = res.data.nextPageToken;
  } while (pageToken);

  // Debug: show what we actually found
  if (allFiles.length) {
    console.log(
      `[checkFileExists] Found match for "${fileName}" ->`,
      allFiles.map((f) => f.id)
    );
  } else {
    console.log(
      `[checkFileExists] No match for "${fileName}" in folder ${folderId}`
    );
  }

  return allFiles.length > 0;
}

app.post("/save_invoice_pdf", upload10.single("pdf"), async (req, res) => {
  const {
    patientInvoiceId,
    patientId,
    patientName,
    patientDepartment,
    patientCountry,
    patientTax,
  } = req.body;

  if (!req.file) {
    return res.status(400).send("No PDF file uploaded");
  }

  const folderName = `${patientId}-${patientName}-${patientDepartment}-${patientCountry}`;
  const fileName = `${patientInvoiceId}-${patientId}-${patientName}-${patientDepartment}-${patientCountry}-Invoice-${patientTax ? "T" : "C"
    }.pdf`;

  try {
    // Google Drive integration
    const driveFolderId = await createFolderIfNotExists(folderName, FOLDER_ID); // Create patient-specific folder
    const patientSubfolderId = await createFolderIfNotExists(
      "invoices",
      driveFolderId
    ); // Create 'invoices' subfolder

    const fileId = await uploadBuffersToDrives(
      req.file.buffer,
      patientSubfolderId,
      fileName,
      req.file.mimetype
    );

    console.log(`File uploaded to Google Drive with ID: ${fileId}`);

    res.send("PDF uploaded to Google Drive successfully");
  } catch (err) {
    console.error("Google Drive upload error:", err);
    res.status(500).send("Error uploading PDF to Google Drive");
  }
});
const uploadBuffersToDrives = async (buffer, folderId, fileName, mimeType) => {
  const bufferStream = new stream.PassThrough();
  bufferStream.end(buffer);

  const { data } = await drive.files.create({
    requestBody: {
      name: fileName,
      parents: [folderId],
      mimeType: mimeType,
    },
    media: {
      mimeType: mimeType,
      body: bufferStream,
    },
    fields: "id",
  });

  return data.id;
};

// API to get folder contents
app.get("/folderContents", (req, res) => {
  const folderPath = req.query.folderPath;

  fs.readdir(folderPath, (err, files) => {
    if (err) {
      return res
        .status(500)
        .json({ success: false, message: "Error reading folder" });
    }

    const contents = files.map((file) => {
      const fullPath = path.join(folderPath, file);
      const isDirectory = fs.lstatSync(fullPath).isDirectory();
      return {
        name: file,
        path: fullPath,
        isDirectory,
      };
    });

    res.json({ success: true, contents });
  });
});

// Recursive function to read Drive folder structure
async function readDriveFolder(folderId) {
  const res = await drive.files.list({
    q: `'${folderId}' in parents and trashed = false`,
    fields: "files(id, name, mimeType)",
    supportsAllDrives: true,
    includeItemsFromAllDrives: true,
  });

  const children = await Promise.all(
    res.data.files.map(async (file) => {
      const isFolder = file.mimeType === "application/vnd.google-apps.folder";
      return {
        id: file.id,
        name: file.name,
        isFolder,
        ...(isFolder ? { children: await readDriveFolder(file.id) } : {}),
      };
    })
  );

  return children;
}
// Your root folder ID in Google Drive
app.get("/folder-structure", async (req, res) => {
  try {
    const structure = await readDriveFolder(FOLDER_ID);
    res.json(structure);
  } catch (err) {
    console.error("Google Drive read error:", err);
    res.status(500).send("Failed to fetch folder structure from Google Drive");
  }
});

app.get("/files/:fileName", (req, res) => {
  const { fileName } = req.params;
  const filePath = path.join(__dirname, "patient_hospital_files", fileName);

  res.sendFile(filePath);
});

async function saveBase64Attachments(
  rawBody,
  emailDate,
  emailSubject,
  hospitalName,
  matchingID,
  referencesArray
) {
  const savedFilePaths = [];
  // Step 1: Clean email subject
  const cleanedSubject = emailSubject.replace(/^((Re:|Fwd:)\s*)+/i, "");

  // Step 2: Extract keyword and the rest
  const extractedPart = cleanedSubject.match(
    /^(Appointment|Report|Pick and Drop|Invitation|Online Consultation)-(.*)$/i
  );

  let specificPart = "";
  let keyword = "";

  if (extractedPart) {
    keyword = extractedPart[1]; // e.g., 'Report'
    specificPart = extractedPart[2]; // e.g., 'PRN-I9N9Z4-Test Stg-Gynecologist Women Disease-Papua New Guinea'
  }

  // Parse the specificPart for patient_id and patient_department
  const specificPartsArray = specificPart.split("-"); // Splits into ["PRN", "P9Z2L0", "Patient Four", "Cardiology", "United Arab Emirates"]
  const patient_id = specificPartsArray[0] + "-" + specificPartsArray[1]; // e.g., "PRN-P9Z2L0"
  const patient_department = specificPartsArray[3]; // e.g., "Cardiology"

  // Find the matching patient in the patients array
  const matchingPatient = await Patient.findOne({
    patient_id: patient_id,
    patient_department: patient_department,
  });

  const attachmentRegexes = [
    /Content-Type:\s*(image\/\w+|application\/pdf|application\/vnd\.openxmlformats-officedocument\.spreadsheetml\.sheet|application\/vnd\.ms-excel|application\/msword|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document);\s*name="([^"]+)"\s*\r?\nContent-Disposition:\s*attachment;\s*filename="([^"]+)"\s*\r?\nContent-Transfer-Encoding:\s*base64\s*\r?\n(?:Content-ID:\s*<([^>]+)>\s*\r?\n)?(?:X-Attachment-Id:\s*([^\r\n]+)\s*\r?\n)?\r?\n([a-zA-Z0-9+/=\r\n]+)(?=\r?\n--)/g,
    /Content-Type:\s*(image\/\w+|application\/pdf|application\/vnd\.openxmlformats-officedocument\.spreadsheetml\.sheet|application\/vnd\.ms-excel|application\/msword|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document);\s*name=([^\r\n]+)\r?\nContent-Transfer-Encoding:\s*base64\r?\nContent-Disposition:\s*attachment;\s*filename=([^\r\n]+)\r?\n(?:X-Part-Id:\s*([^\r\n]+)\r?\n)?\r?\n([a-zA-Z0-9+/=\r\n]+)(?=\r?\n--)/g,
    /Content-Type:\s*(image\/\w+|application\/pdf|application\/vnd\.openxmlformats-officedocument\.spreadsheetml\.sheet|application\/vnd\.ms-excel|application\/msword|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document);\s*name=([^\r\n]+)\r?\nContent-Description:\s*([^"\r\n]+)\r?\nContent-Disposition:\s*attachment;\s*filename="([^"]+)";\s*size=(\d+);\s*[^]*?Content-Transfer-Encoding:\s*base64\r?\n([a-zA-Z0-9+/=\r\n]+)(?=\r?\n--_.*?--|\r?\n--|\r?\n$)/g,
    /(?<=\r?\n)--[\w-=]+[\s\S]*?Content-Disposition:\s*(?:inline|attachment);\s*filename="?([^"\r\n]+)"?\s*Content-Type:\s*([\w\/\-\.\+]+)[\s\S]*?(?:Content-Transfer-Encoding:\s*(base64|quoted-printable|binary))?\s*\r?\n([\s\S]+?)(?=\r?\n--|$)/gm,
  ];

  const processAttachments = async (regexes) => {
    for (const regex of regexes) {
      let match;
      while ((match = regex.exec(rawBody)) !== null) {
        let filename, contentType, base64Content;

        if (match.length >= 7) {
          // Handling the first set of regex patterns
          contentType = match[1];
          filename = match[3] ? match[3].replace(/"/g, "") : match[2];
          base64Content =
            match[7]?.replace(/\r?\n/g, "") ||
            match[6]?.replace(/\r?\n/g, "") ||
            match[5]?.replace(/\r?\n/g, "") ||
            match[4]?.replace(/\r?\n/g, "") ||
            match[2]?.replace(/\r?\n/g, "");
        } else {
          // Handling the second regex pattern
          filename = match[1];
          contentType = match[2];
          function extractBase64Content(emailContent) {
            // Regular expression to extract Base64 encoded content
            let base64Regex =
              /Content-Transfer-Encoding:\s*base64\s*\r\n([\s\S]+?)\r\n--/g;

            let match;

            while ((match = base64Regex.exec(emailContent)) !== null) {
              return match[1].replace(/\s+/g, ""); // Remove spaces & newlines and return first match
            }

            return null;
          }

          // Example usage
          base64Content = extractBase64Content(match.input);
          console.log(match);
        }

        if (!base64Content) {
          console.error(
            `⚠️ Missing base64 content for attachment: ${filename}`
          );
          continue;
        }

        console.log(
          `Detected attachment - ContentType: ${contentType}, Filename: ${filename}`
        );

        // Decode the base64 content
        const buffer = Buffer.from(base64Content, "base64");

        try {
          const originalNameWithoutExt = path.parse(filename).name;
          const fileExtension = path.extname(filename);
          const fileNameWithDate = `${originalNameWithoutExt}-${Date.now()}${fileExtension}`;

          // Create folder in Google Drive if it doesn’t exist
          const driveFolderId = await createFolderIfNotExists(
            specificPart,
            FOLDER_ID
          );
          console.log(`Drive Folder ID for ${specificPart}: ${driveFolderId}`);

          // Create 'hospital' folder inside specific part folder
          const hospitalFolderId = await createFolderIfNotExists(
            "hospital",
            driveFolderId
          );
          console.log(`'Hospital' Folder ID: ${hospitalFolderId}`);

          // Create 'Response-${hospitalName}' folder within the 'hospital' folder
          const hospitalResponseFolderId = await createFolderIfNotExists(
            `Response-${hospitalName}`,
            hospitalFolderId
          );
          console.log(
            `Response Folder ID for ${hospitalName}: ${hospitalResponseFolderId}`
          );

          // Save the file to the 'Response-${hospitalName}' folder
          // const fileId = await uploadFileToDrive(filePath, hospitalResponseFolderId, filename);
          const fileId = await uploadFetchEmailFileToDrive(
            buffer,
            hospitalResponseFolderId,
            fileNameWithDate,
            contentType
          );

          console.log(`File uploaded to Google Drive with ID: ${fileId}`);

          savedFilePaths.push({
            url: `https://drive.google.com/file/d/${fileId}`,
            type: contentType,
            filename: filename,
          });

          if (referencesArray && Array.isArray(referencesArray)) {
            const existingNotifications = await Notification.find({
              notification_id: { $in: referencesArray },
            }).select("notification_id");

            const existingIds = new Set(
              existingNotifications.map((n) => n.notification_id)
            );

            const newReferences = referencesArray.filter(
              (ref) => !existingIds.has(ref)
            );

            for (const reference of newReferences) {
              const generateId = () =>
                "IMW-" +
                String(Math.floor(Math.random() * 100000)).padStart(5, "0");
              const newNotificationId = generateId();

              const newNotification = new Notification({
                notification_id: reference,
                title: `IMW CRM Response-${hospitalName}`,
                unique_id: matchingPatient ? matchingPatient.unique_id : null,
                patient_department: matchingPatient
                  ? matchingPatient.patient_department
                  : null,
                description: `This is to inform you that the ${keyword} Response-${hospitalName} has been received`,
                generatedBy: `Response-${hospitalName}`,
                assign_to: matchingPatient ? matchingPatient.assign_to : null,
                textColor: "info",
                date: new Date(),
              });

              await newNotification.save();
              console.log(`Notification saved with ID: ${newNotificationId}`);
            }

            if (newReferences.length === 0) {
              console.log(
                "All notifications already exist. No new notification created."
              );
            }
          } else {
            console.error(
              "No valid referencesArray provided for notifications."
            );
          }
        } catch (driveError) {
          console.error(
            `Google Drive upload error for ${filename}:`,
            driveError
          );
        }
      }
    }
  };
  // Process attachments with both regexes and await the result
  await Promise.all([
    processAttachments(attachmentRegexes), // Process first format
  ]);

  return savedFilePaths; // Return array of saved file paths for the current email response
}

function decodeQuotedPrintable(str) {
  return str
    .replace(/=3D/g, "=") // Convert encoded "=" back to "="
    .replace(/=C2=A0/g, " ") // Convert encoded space
    .replace(/=E2=80=AF/g, " ") // Convert special space characters
    .replace(/=\r?\n/g, "") // Remove soft line breaks
    .replace(/=([0-9A-F]{2})/g, (match, p1) =>
      String.fromCharCode(parseInt(p1, 16))
    ); // Decode other characters
}

function extractHtmlFromBody(body) {
  // Extract HTML content if <html> tags exist
  const htmlMatch = body.match(/<html[\s\S]*?<\/html>/i);
  if (htmlMatch) {
    return decodeQuotedPrintable(htmlMatch[0]); // Full HTML content (decoded)
  }

  // 2. Handle Base64 encoded multipart emails
  const base64Match = body.match(
    /Content-Type:\s*text\/html;\s*charset="utf-8"\s*Content-Transfer-Encoding:\s*base64\s*([\s\S]*?)--_/i
  );
  if (base64Match) {
    try {
      const base64Content = base64Match[1].trim();
      const decodedContent = atob(base64Content); // Base64 decode
      const extractedBody = decodedContent.match(/<body[\s\S]*?<\/body>/i);
      return extractedBody ? extractedBody[0] : decodedContent; // Return <body> content if found
    } catch (error) {
      console.error("Error decoding Base64 content:", error);
    }
  }

  // Extract <div> content if no full HTML exists
  const divRegex = /<div[\s\S]*?<\/div>/gi;
  let matches = [];
  let match;
  while ((match = divRegex.exec(body)) !== null) {
    matches.push(match[0]); // Store full <div> ... </div>
  }

  return matches.length ? decodeQuotedPrintable(matches.join("")) : null; // Join all divs into one string and decode
}

// Function to fetch and process emails
let isFetchingEmails = false; // Singleton lock to avoid multiple instances fetching emails

// async function fetchEmails() {
//   if (isFetchingEmails) return; // Prevent multiple instances of fetching emails
//   isFetchingEmails = true;

//   try {
//     // Fetch email IDs and associated hospital names from collections
//     const emails = await EmailReportResponse.find().select(
//       "email_id hospital_name"
//     );
//     const emailAppointment = await EmailAppointmentResponse.find().select(
//       "email_id hospital_name"
//     );
//     const emailInvitation = await EmailInvitationResponse.find().select(
//       "email_id hospital_name"
//     );
//     const emailPickDrop = await EmailPickDropResponse.find().select(
//       "email_id hospital_name"
//     );
//     const emailOnlineConsultations =
//       await EmailOnlineConsultationResponse.find().select(
//         "email_id hospital_name"
//       );

//     // Combine all collections into a single map for quick lookup
//     const emailDataMap = [
//       ...emails,
//       ...emailAppointment,
//       ...emailInvitation,
//       ...emailPickDrop,
//       ...emailOnlineConsultations,
//     ].reduce((map, { email_id, hospital_name }) => {
//       map[email_id] = hospital_name;
//       return map;
//     }, {});

//     // IMAP configuration
//     const config = await createIMAPConfig();
//     const connection = await imaps.connect(config);
//     await connection.openBox("INBOX");

//     const searchCriteria = ["UNSEEN"];
//     const fetchOptions = {
//       bodies: ["HEADER.FIELDS (FROM TO SUBJECT DATE REFERENCES)", "TEXT"],
//       struct: true,
//       markSeen: true,
//     };

//     const results = await connection.search(searchCriteria, fetchOptions);

//     for (const res of results) {
//       const headerPart = res.parts.find(
//         (part) =>
//           part.which === "HEADER.FIELDS (FROM TO SUBJECT DATE REFERENCES)"
//       );
//       const header = headerPart ? headerPart.body : {};
//       const rawBodyPart = res.parts.find((part) => part.which === "TEXT");

//       const cleanedData = extractHtmlFromBody(rawBodyPart.body);

//       const rawBody = rawBodyPart ? rawBodyPart.body : "";

//       const decodedBody = Buffer.from(rawBody, "base64").toString("utf-8");

//       // Example usage
//       let firstDivContent = cleanHTML(rawBody);
//       const referencesHeader = header.references ? header.references[0] : "";
//       const inReplyToHeader = header["in-reply-to"]
//         ? header["in-reply-to"][0]
//         : "";
//       const referencesArray = [
//         ...new Set(
//           [...referencesHeader.split(/\s+/), inReplyToHeader].filter(
//             (ref) => ref
//           )
//         ),
//       ];

//       // // Determine which email ID(s) this email response matches
//       let matchingID = referencesArray.find((ref) =>
//         emailDataMap.hasOwnProperty(ref)
//       );

//       if (!matchingID) {
//         // Try to match a substring or partial match (for MacBook case)
//         matchingID = Object.keys(emailDataMap).find((emailRef) =>
//           referencesArray.some((ref) => emailRef.includes(ref))
//         );
//       }

//       if (matchingID) {
//         // Parse the raw body to get plain text
//         const parsed = await simpleParser(rawBody);

//         const cleanedHTML = cleanHTML(parsed.html || parsed.textAsHtml);

//         let plainTextBody = parsed.text || "";

//         plainTextBody = parsed.text.split(
//           "________________________________"
//         )[0];

//         // Clean up the plain text body
//         plainTextBody = plainTextBody.replace(/\r\n/g, " ");

//         // Extract the relevant part of the body (remove unwanted metadata and replies)
//         const newTextBody = plainTextBody.split(/On\s.*\swrote:/)[0].trim();

//         // Get hospital_name from the map
//         const hospitalName = emailDataMap[matchingID] || "";

//         // Extract filenames using saveBase64Attachments function
//         const emailDate = new Date(header.date[0]);
//         const attachments = await saveBase64Attachments(
//           rawBody,
//           emailDate,
//           header.subject[0] || "",
//           hospitalName || "",
//           matchingID,
//           referencesArray
//         );

//         const emailResponse = {
//           id:
//             "IMW-" +
//             String(Math.floor(Math.random() * 100000)).padStart(5, "0"),
//           hospital_name: hospitalName, // Use hospital_name here
//           from: header.from[0] || "",
//           to: header.to[0] || "",
//           subject: header.subject[0] || "",
//           date: emailDate || "",
//           body: cleanedData || "", // Cleaned up body
//           attachments,
//         };

//         // Determine which collection to update based on matchingID
//         let updateCollection;
//         if (emails.some((email) => email.email_id === matchingID)) {
//           updateCollection = EmailReportResponse;
//         } else if (
//           emailAppointment.some((email) => email.email_id === matchingID)
//         ) {
//           updateCollection = EmailAppointmentResponse;
//         } else if (
//           emailInvitation.some((email) => email.email_id === matchingID)
//         ) {
//           updateCollection = EmailInvitationResponse;
//         } else if (
//           emailPickDrop.some((email) => email.email_id === matchingID)
//         ) {
//           updateCollection = EmailPickDropResponse;
//         } else if (
//           emailOnlineConsultations.some(
//             (email) => email.email_id === matchingID
//           )
//         ) {
//           updateCollection = EmailOnlineConsultationResponse;
//         }

//         const existingEmail = await updateCollection.findOne({
//           email_id: matchingID,
//           "email_response.date": emailResponse.date,
//         });

//         if (existingEmail) {
//           // Check if the existing response's body is empty or missing
//           const existingResponse = existingEmail.email_response.find(
//             (response) =>
//               response.date.getTime() === emailResponse.date.getTime()
//           );

//           if (!existingResponse.body || existingResponse.body.trim() === "") {
//             // Update the existing response's body
//             await updateCollection.findOneAndUpdate(
//               {
//                 email_id: matchingID,
//                 "email_response.date": emailResponse.date,
//               },
//               {
//                 $set: { "email_response.$.body": emailResponse.body },
//               }
//             );
//           }
//         } else {
//           // If no existing response, push new response
//           await updateCollection.findOneAndUpdate(
//             { email_id: matchingID },
//             {
//               $push: { email_response: emailResponse },
//             },
//             { upsert: true, new: true }
//           );
//         }

//         // Mark the email as SEEN after processing
//         await connection.addFlags(res.attributes.uid, ["\\Seen"]);
//       }
//     }
//     // Close connection
//     connection.end();
//   } catch (err) {
//     console.error(err);
//   } finally {
//     isFetchingEmails = false; // Unlock to allow fetching in the future
//   }
// }
const {
  listUnreadMessageIds,
  getMessageFull,
  extractBodyAndAttachments,
  getHeader,
  markRead,
} = require("../gmailReplies");




// // const {
// //   createFolderIfNotExists,
// //   uploadFetchEmailFileToDrive,
// // } = require("./googleDriveUtils"); // <-- adjust path or provide your utils

// async function fetchEmails() {
//   if (isFetchingEmails) return;
//   isFetchingEmails = true;

//   try {
//     // 1) Load sent records (Message-ID you stored as email_id)
//     const emails = await EmailReportResponse.find().select("email_id hospital_name");
//     const emailAppointment = await EmailAppointmentResponse.find().select("email_id hospital_name");
//     const emailInvitation = await EmailInvitationResponse.find().select("email_id hospital_name");
//     const emailPickDrop = await EmailPickDropResponse.find().select("email_id hospital_name");
//     const emailOnlineConsultations = await EmailOnlineConsultationResponse.find().select("email_id hospital_name");

//     const idToMeta = {};
//     for (const d of emails) idToMeta[d.email_id] = { hospital_name: d.hospital_name, coll: EmailReportResponse };
//     for (const d of emailAppointment) idToMeta[d.email_id] = { hospital_name: d.hospital_name, coll: EmailAppointmentResponse };
//     for (const d of emailInvitation) idToMeta[d.email_id] = { hospital_name: d.hospital_name, coll: EmailInvitationResponse };
//     for (const d of emailPickDrop) idToMeta[d.email_id] = { hospital_name: d.hospital_name, coll: EmailPickDropResponse };
//     for (const d of emailOnlineConsultations) idToMeta[d.email_id] = { hospital_name: d.hospital_name, coll: EmailOnlineConsultationResponse };

//     // 2) Get unread inbox messages
//     const ids = await listUnreadMessageIds("in:inbox is:unread newer_than:30d", 200);

//     for (const id of ids) {
//       const msg = await getMessageFull(id);
//       const headers = msg.payload.headers || [];

//       const from = getHeader(headers, "From");
//       const to = getHeader(headers, "To");
//       const subject = getHeader(headers, "Subject");
//       const dateStr = getHeader(headers, "Date");
//       const inReplyTo = getHeader(headers, "In-Reply-To");
//       const references = getHeader(headers, "References");

//       // collect references for matching
//       const refSet = new Set(
//         [inReplyTo, ...(references ? references.split(/\s+/) : [])].filter(Boolean)
//       );

//       // 3) match to stored Message-ID
//       let matchingId = null;
//       for (const ref of refSet) {
//         if (idToMeta[ref]) { matchingId = ref; break; }
//       }
//       if (!matchingId) {
//         // optional: partial loose match
//         const keys = Object.keys(idToMeta);
//         matchingId = keys.find(k => [...refSet].some(r => k.includes(r) || r.includes(k))) || null;
//       }
//       if (!matchingId) {
//         // not our thread → mark as read (optional)
//         await markRead(id);
//         continue;
//       }

//       const meta = idToMeta[matchingId];

//       // 4) body + attachments
//       const { bodyHtml, bodyText, attachments } = await extractBodyAndAttachments(msg);
//       const body = bodyHtml || bodyText || "";

//       // 5) Save attachments to Drive in /<SpecificPart>/hospital/Response-<Hospital>/
//       // SpecificPart is derived from subject: "<Keyword>-<SpecificPart>"
//       // Example subject: "Report-PRN-P5G4O2-Name-Dept-Country-6.pdf"
//       let specificPart = "";
//       const cleanedSubject = subject.replace(/^((Re:|Fwd:)\s*)+/i, "");
//       const matched = cleanedSubject.match(/^(Appointment|Report|Pick and Drop|Invitation|Online Consultation)-(.*)$/i);
//       if (matched) {
//         specificPart = matched[2]; // rest of subject
//       }

//       const savedAtts = [];
//       if (attachments && attachments.length) {
//         const driveFolderId = await createFolderIfNotExists(specificPart || "Unknown", FOLDER_ID);
//         const hospitalFolderId = await createFolderIfNotExists("hospital", driveFolderId);
//         const responseFolderId = await createFolderIfNotExists(`Response-${meta.hospital_name}`, hospitalFolderId);

//         for (const a of attachments) {
//           const filename = a.filename || `file-${Date.now()}`;
//           const fileId = await uploadFetchEmailFileToDrive(a.data, responseFolderId, filename, a.mimeType || "application/octet-stream");
//           savedAtts.push({
//             url: `https://drive.google.com/file/d/${fileId}`,
//             type: a.mimeType,
//             filename,
//           });
//         }
//       }

//       // 6) DB update
//       const emailResponse = {
//         id: "IMW-" + String(Math.floor(Math.random() * 100000)).padStart(5, "0"),
//         hospital_name: meta.hospital_name,
//         from,
//         to,
//         subject,
//         date: new Date(dateStr),
//         body,
//         attachments: savedAtts,
//       };

//       await meta.coll.findOneAndUpdate(
//         { email_id: matchingId },
//         { $push: { email_response: emailResponse } },
//         { upsert: true, new: true }
//       );

//        // 7) 🔔 Create Notification
//       const generateId = () =>
//         "IMW-" + String(Math.floor(Math.random() * 100000)).padStart(5, "0");
//       const newNotificationId = generateId();

//       const newNotification = new Notification({
//         notification_id: newNotificationId,
//         title: `IMW CRM Response-${hospital_name}`,
//         unique_id: patient ? patient.unique_id : null,
//         patient_department: patient ? patient.patient_department : null,
//         description: `This is to inform you that the ${keyword} Response-${hospital_name} has been received`,
//         generatedBy: `Response-${hospital_name}`,
//         assign_to: patient ? patient.assign_to : null,
//         textColor: "info",
//         date: new Date(),
//       });

//       await newNotification.save();

//       // 7) Mark read
//       await markRead(id);
//     }
//   } catch (e) {
//     console.error("fetchEmails (Gmail API) error:", e);
//   } finally {
//     isFetchingEmails = false;
//   }
// }


async function fetchEmails() {
  if (isFetchingEmails) return;
  isFetchingEmails = true;

  try {
    // 1) Load sent records (Message-ID you stored as email_id)
    const emails = await EmailReportResponse.find().select("email_id hospital_name unique_id patient_department assign_to patient_id");
    const emailAppointment = await EmailAppointmentResponse.find().select("email_id hospital_name unique_id patient_department assign_to patient_id");
    const emailInvitation = await EmailInvitationResponse.find().select("email_id hospital_name unique_id patient_department assign_to patient_id");
    const emailPickDrop = await EmailPickDropResponse.find().select("email_id hospital_name unique_id patient_department assign_to patient_id");
    const emailOnlineConsultations = await EmailOnlineConsultationResponse.find().select("email_id hospital_name unique_id patient_department assign_to patient_id");

    const idToMeta = {};
    for (const d of emails) idToMeta[d.email_id] = { hospital_name: d.hospital_name, coll: EmailReportResponse, patient: d };
    for (const d of emailAppointment) idToMeta[d.email_id] = { hospital_name: d.hospital_name, coll: EmailAppointmentResponse, patient: d };
    for (const d of emailInvitation) idToMeta[d.email_id] = { hospital_name: d.hospital_name, coll: EmailInvitationResponse, patient: d };
    for (const d of emailPickDrop) idToMeta[d.email_id] = { hospital_name: d.hospital_name, coll: EmailPickDropResponse, patient: d };
    for (const d of emailOnlineConsultations) idToMeta[d.email_id] = { hospital_name: d.hospital_name, coll: EmailOnlineConsultationResponse, patient: d };

    // 2) Get unread inbox messages
    const ids = await listUnreadMessageIds("in:inbox is:unread newer_than:30d", 200);

    // helper to extract patient_id and department from subject
    function extractPatientInfo(subject) {
      const cleanedSubject = subject.replace(/^((Re:|Fwd:)\s*)+/i, "").trim();

      const regex = /(PRN-[A-Z0-9]+)-(.+?)-(.+?)-([A-Za-z]+)$/i;
      const match = cleanedSubject.match(regex);

      const patient_id = match ? match[1] : null;
      const patient_name = match ? match[2].trim() : null;
      const patient_department = match ? match[3].trim() : null;
      const patient_country = match ? match[4].trim() : null;

      return { patient_id, patient_name, patient_department, patient_country };
    }

    for (const id of ids) {
      const msg = await getMessageFull(id);
      const headers = msg.payload.headers || [];

      const from = getHeader(headers, "From");
      const to = getHeader(headers, "To");
      const subject = getHeader(headers, "Subject");
      const dateStr = getHeader(headers, "Date");
      const inReplyTo = getHeader(headers, "In-Reply-To");
      const references = getHeader(headers, "References");

      // collect references for matching
      const refSet = new Set(
        [inReplyTo, ...(references ? references.split(/\s+/) : [])].filter(Boolean)
      );

      // 3) match to stored Message-ID
      let matchingId = null;
      for (const ref of refSet) {
        if (idToMeta[ref]) { matchingId = ref; break; }
      }
      if (!matchingId) {
        const keys = Object.keys(idToMeta);
        matchingId = keys.find(k => [...refSet].some(r => k.includes(r) || r.includes(k))) || null;
      }
      if (!matchingId) {
        await markRead(id);
        continue;
      }

      const meta = idToMeta[matchingId];
      const { hospital_name, coll } = meta;

      // 4) body + attachments
      const { bodyHtml, bodyText, attachments } = await extractBodyAndAttachments(msg);
      const body = bodyHtml || bodyText || "";

      // 5) detect keyword
      const cleanedSubject = subject.replace(/^((Re:|Fwd:)\s*)+/i, "");
      const matched = cleanedSubject.match(/^(Appointment|Report|Pick and Drop|Invitation|Online Consultation)-(.*)$/i);
      let keyword = "";
      let specificPart = "";
      if (matched) {
        keyword = matched[1];
        specificPart = matched[2];
      }

      // 6) Save attachments to Drive
      const savedAtts = [];
      if (attachments && attachments.length) {
        const driveFolderId = await createFolderIfNotExists(specificPart || "Unknown", FOLDER_ID);
        const hospitalFolderId = await createFolderIfNotExists("hospital", driveFolderId);
        const responseFolderId = await createFolderIfNotExists(`Response-${hospital_name}`, hospitalFolderId);

        for (const a of attachments) {
          const filename = a.filename || `file-${Date.now()}`;
          const fileId = await uploadFetchEmailFileToDrive(a.data, responseFolderId, filename, a.mimeType || "application/octet-stream");
          savedAtts.push({
            url: `https://drive.google.com/file/d/${fileId}`,
            type: a.mimeType,
            filename,
          });
        }
      }

      // 7) Save email response in DB
      const emailResponse = {
        id: "IMW-" + String(Math.floor(Math.random() * 100000)).padStart(5, "0"),
        hospital_name,
        from,
        to,
        subject,
        date: new Date(dateStr),
        body,
        attachments: savedAtts,
      };

      await coll.findOneAndUpdate(
        { email_id: matchingId },
        { $push: { email_response: emailResponse } },
        { upsert: true, new: true }
      );

      // 8) Extract patient info from subject
      const { patient_id, patient_department } = extractPatientInfo(subject);

      // 9) Find matched patient from DB
      let matchedPatient = null;

      if (patient_id && patient_department) {
        matchedPatient = await Patient.findOne({
          patient_id: patient_id,
          patient_department: new RegExp(`^${patient_department}$`, "i") // case-insensitive exact match
        });
      }

      // 10) Create Notification
      const generateId = () =>
        "IMW-" + String(Math.floor(Math.random() * 100000)).padStart(5, "0");
      const newNotificationId = generateId();

      const newNotification = new Notification({
        notification_id: newNotificationId,
        title: `IMW CRM Response-${hospital_name}`,
        unique_id: matchedPatient ? matchedPatient.unique_id : null,
        patient_department: matchedPatient ? matchedPatient.patient_department : patient_department,
        description: `This is to inform you that the ${keyword} Response-${hospital_name} has been received`,
        generatedBy: `Response-${hospital_name}`,
        assign_to: matchedPatient ? matchedPatient.assign_to : null,
        textColor: "info",
        date: new Date(),
      });

      await newNotification.save();

      // 11) Mark as read
      await markRead(id);
    }
  } catch (e) {
    console.error("fetchEmails (Gmail API) error:", e);
  } finally {
    isFetchingEmails = false;
  }
}



// async function fetchEmails() {
//   if (isFetchingEmails) return;
//   isFetchingEmails = true;

//   try {
//     // 1) Load sent records (Message-ID you stored as email_id)
//     const emails = await EmailReportResponse.find().select("email_id hospital_name unique_id patient_department assign_to");
//     const emailAppointment = await EmailAppointmentResponse.find().select("email_id hospital_name unique_id patient_department assign_to");
//     const emailInvitation = await EmailInvitationResponse.find().select("email_id hospital_name unique_id patient_department assign_to");
//     const emailPickDrop = await EmailPickDropResponse.find().select("email_id hospital_name unique_id patient_department assign_to");
//     const emailOnlineConsultations = await EmailOnlineConsultationResponse.find().select("email_id hospital_name unique_id patient_department assign_to");

//     const idToMeta = {};
//     for (const d of emails) idToMeta[d.email_id] = { hospital_name: d.hospital_name, coll: EmailReportResponse, patient: d };
//     for (const d of emailAppointment) idToMeta[d.email_id] = { hospital_name: d.hospital_name, coll: EmailAppointmentResponse, patient: d };
//     for (const d of emailInvitation) idToMeta[d.email_id] = { hospital_name: d.hospital_name, coll: EmailInvitationResponse, patient: d };
//     for (const d of emailPickDrop) idToMeta[d.email_id] = { hospital_name: d.hospital_name, coll: EmailPickDropResponse, patient: d };
//     for (const d of emailOnlineConsultations) idToMeta[d.email_id] = { hospital_name: d.hospital_name, coll: EmailOnlineConsultationResponse, patient: d };

//     // 2) Get unread inbox messages
//     const ids = await listUnreadMessageIds("in:inbox is:unread newer_than:30d", 200);

//     for (const id of ids) {
//       const msg = await getMessageFull(id);
//       const headers = msg.payload.headers || [];

//       const from = getHeader(headers, "From");
//       const to = getHeader(headers, "To");
//       const subject = getHeader(headers, "Subject");
//       const dateStr = getHeader(headers, "Date");
//       const inReplyTo = getHeader(headers, "In-Reply-To");
//       const references = getHeader(headers, "References");

//       // collect references for matching
//       const refSet = new Set(
//         [inReplyTo, ...(references ? references.split(/\s+/) : [])].filter(Boolean)
//       );

//       // 3) match to stored Message-ID
//       let matchingId = null;
//       for (const ref of refSet) {
//         if (idToMeta[ref]) { matchingId = ref; break; }
//       }
//       if (!matchingId) {
//         // optional: loose match
//         const keys = Object.keys(idToMeta);
//         matchingId = keys.find(k => [...refSet].some(r => k.includes(r) || r.includes(k))) || null;
//       }
//       if (!matchingId) {
//         await markRead(id);
//         continue;
//       }

//       const meta = idToMeta[matchingId];
//       const { hospital_name, coll, patient } = meta;

//       // 4) body + attachments
//       const { bodyHtml, bodyText, attachments } = await extractBodyAndAttachments(msg);
//       const body = bodyHtml || bodyText || "";

//       // 5) Save attachments to Drive
//       let specificPart = "";
//       const cleanedSubject = subject.replace(/^((Re:|Fwd:)\s*)+/i, "");
//       const matched = cleanedSubject.match(/^(Appointment|Report|Pick and Drop|Invitation|Online Consultation)-(.*)$/i);
//       let keyword = "";
//       if (matched) {
//         keyword = matched[1];
//         specificPart = matched[2];
//       }

//       const savedAtts = [];
//       if (attachments && attachments.length) {
//         const driveFolderId = await createFolderIfNotExists(specificPart || "Unknown", FOLDER_ID);
//         const hospitalFolderId = await createFolderIfNotExists("hospital", driveFolderId);
//         const responseFolderId = await createFolderIfNotExists(`Response-${hospital_name}`, hospitalFolderId);

//         for (const a of attachments) {
//           const filename = a.filename || `file-${Date.now()}`;
//           const fileId = await uploadFetchEmailFileToDrive(a.data, responseFolderId, filename, a.mimeType || "application/octet-stream");
//           savedAtts.push({
//             url: `https://drive.google.com/file/d/${fileId}`,
//             type: a.mimeType,
//             filename,
//           });
//         }
//       }

//       // 6) Save email response in DB
//       const emailResponse = {
//         id: "IMW-" + String(Math.floor(Math.random() * 100000)).padStart(5, "0"),
//         hospital_name,
//         from,
//         to,
//         subject,
//         date: new Date(dateStr),
//         body,
//         attachments: savedAtts,
//       };

//       await coll.findOneAndUpdate(
//         { email_id: matchingId },
//         { $push: { email_response: emailResponse } },
//         { upsert: true, new: true }
//       );

//       // 7) Create Notification
//       const generateId = () =>
//         "IMW-" + String(Math.floor(Math.random() * 100000)).padStart(5, "0");
//       const newNotificationId = generateId();

//       const newNotification = new Notification({
//         notification_id: newNotificationId,
//         title: `IMW CRM Response-${hospital_name}`,
//         unique_id: patient ? patient.unique_id : null,
//         patient_department: patient ? patient.patient_department : null,
//         description: `This is to inform you that the ${keyword} Response-${hospital_name} has been received`,
//         generatedBy: `Response-${hospital_name}`,
//         assign_to: patient ? patient.assign_to : null,
//         textColor: "info",
//         date: new Date(),
//       });

//       await newNotification.save();

//       // 8) Mark as read
//       await markRead(id);
//     }
//   } catch (e) {
//     console.error("fetchEmails (Gmail API) error:", e);
//   } finally {
//     isFetchingEmails = false;
//   }
// }




































const sanitizeHtml = require("sanitize-html");

function cleanHTML(rawHTML) {
  const unwantedFooterPatterns = [
    /On.*?wrote:.*?Dear IPS Team,([\s\S]*?)Medical Team\s*Instant Medical Wellness LLP\./gi, // Matches unwanted footer with "On Fri,...wrote"
  ];

  // First, remove any unwanted footers or specific content patterns
  unwantedFooterPatterns.forEach((pattern) => {
    rawHTML = rawHTML.replace(pattern, "");
  });

  return sanitizeHtml(rawHTML, {
    // Allowed HTML tags
    allowedTags: [
      "div",
      "span",
      "table",
      "thead",
      "tbody",
      "tr",
      "th",
      "td",
      "b",
      "i",
      "u",
      "a",
      "p",
      "br",
      "ul",
      "ol",
      "li",
    ],
    // Allowed attributes for tags
    allowedAttributes: {
      "*": ["style", "href", "src", "colspan", "rowspan", "alt"],
    },
    // Transform tags and modify attributes
    transformTags: {
      "*": (tagName, attribs) => {
        if (attribs.style) {
          attribs.style = attribs.style.replace(/width:0px;/g, "");
        }
        return { tagName, attribs };
      },
    },
    // Modify raw text content inside HTML
    textFilter: (text) => {
      return text
        .replace(/=3D/g, "=") // Decode `=3D` artifacts from quoted-printable encoding
        .replace(/&lt;/g, "<") // Decode `<`
        .replace(/&gt;/g, ">") // Decode `>`
        .replace(/&amp;/g, "&") // Decode `&`
        .replace(/&quot;/g, '"') // Decode `"`
        .replace(/&apos;/g, "'") // Decode `'`
        .replace(/\s{2,}/g, " ") // Collapse multiple spaces
        .trim(); // Trim leading/trailing whitespace
    },
    exclusiveFilter: (frame) => {
      return (
        frame.tag === "style" || // Remove `<style>` blocks
        frame.tag === "script" || // Remove `<script>` blocks
        frame.tag === "meta" || // Remove `<meta>` blocks
        (frame.attribs &&
          frame.attribs.style &&
          frame.attribs.style.includes("display:none")) // Remove hidden elements
      );
    },
  });
}

// Endpoint to manually trigger email fetching
app.get("/fetch_emails", async (req, res) => {
  await fetchEmails();
  return res
    .status(200)
    .json({ success: true, message: "Emails fetched and saved to database" });
});

async function getDriveClient() {
  const client = await auth.getClient();
  console.log("✅ Authenticated successfully");
  return google.drive({ version: "v3", auth: client });
}

async function findFolderIdByName(name, parentId, drive) {
  console.log(`🔍 Searching for folder '${name}' inside '${parentId}'`);
  const res = await drive.files.list({
    q: `'${parentId}' in parents and name = '${name}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`,
    fields: "files(id, name)",
  });
  const folder = res.data.files[0];
  if (folder) {
    console.log(`✅ Found folder: ${folder.name} → ID: ${folder.id}`);
    return folder.id;
  } else {
    console.log(`❌ Folder '${name}' not found under parent ID '${parentId}'`);
    return null;
  }
}

async function getFilesInFolder(folderId, drive) {
  console.log(`📂 Getting files in folder ID: ${folderId}`);
  const res = await drive.files.list({
    q: `'${folderId}' in parents and trashed = false`,
    fields: "files(id, name, mimeType)",
  });
  console.log(`📦 Found ${res.data.files.length} files`);
  return res.data.files.map((file) => ({
    id: file.id,
    name: file.name,
    mimeType: file.mimeType,
    previewLink: `https://drive.google.com/uc?id=${file.id}`,
  }));
}

// async function fetchPatientFolderFiles() {
//   const drive = await getDriveClient();

//   const level1 = await findFolderIdByName('PRN-M8J6N6-Ravi Test-Full Body Checkup-Armenia', FOLDER_ID, drive);
//   if (!level1) return console.log('❌ Level 1 folder not found');

//   const patientFolderId = await findFolderIdByName('patient', level1, drive);
//   if (!patientFolderId) return console.log('❌ patient folder not found');

//   const files = await getFilesInFolder(patientFolderId, drive);
//   console.log("🎉 Final files fetched:", files);
//   return files;
// }

// // 🚀 Start fetch
// fetchPatientFolderFiles().catch(console.error);

async function getDriveClient() {
  const client = await auth.getClient();
  return google.drive({ version: "v3", auth: client });
}

async function findFolderIdByName(name, parentId, drive) {
  const res = await drive.files.list({
    q: `'${parentId}' in parents and name = '${name}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`,
    fields: "files(id, name)",
  });
  return res.data.files[0]?.id || null;
}

async function getFilesInFolder(folderId, drive) {
  const res = await drive.files.list({
    q: `'${folderId}' in parents and trashed = false`,
    fields: "files(id, name, mimeType)",
  });

  return res.data.files.map((file) => ({
    id: file.id,
    name: file.name,
    mimeType: file.mimeType,
    previewLink: `https://drive.google.com/uc?id=${file.id}`,
  }));
}

app.get("/patient-files", async (req, res) => {
  try {
    const drive = await getDriveClient();

    const level1 = await findFolderIdByName(
      "PRN-M8J6N6-Ravi Test-Full Body Checkup-Armenia",
      FOLDER_ID,
      drive
    );
    if (!level1) return res.status(404).json({ error: "PRN folder not found" });

    const patientFolderId = await findFolderIdByName("patient", level1, drive);
    if (!patientFolderId)
      return res.status(404).json({ error: "Patient folder not found" });

    const files = await getFilesInFolder(patientFolderId, drive);
    res.json({ files });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch files" });
  }
});
// route: /fetch-google-pdf?fileId=FILE_ID
app.get("/fetch-google-pdf", async (req, res) => {
  const { fileId } = req.query;
  try {
    const fileUrl = `https://drive.google.com/uc?export=download&id=${fileId}`;
    const response = await fetch(fileUrl);

    if (!response.ok) {
      return res
        .status(400)
        .json({ message: "Failed to fetch from Google Drive" });
    }

    const buffer = await response.arrayBuffer();
    res.setHeader("Content-Type", "application/pdf");
    res.send(Buffer.from(buffer));
  } catch (err) {
    res
      .status(500)
      .json({ error: "Internal server error", details: err.message });
  }
});

app.get("/fetch-google-image", async (req, res) => {
  const { fileId } = req.query;

  try {
    if (!fileId) {
      return res.status(400).json({ error: "Missing fileId parameter" });
    }

    const fileUrl = `https://drive.google.com/uc?export=download&id=${fileId}`;
    const response = await fetch(fileUrl);

    if (!response.ok) {
      return res
        .status(400)
        .json({ message: "Failed to fetch image from Google Drive" });
    }

    const contentType = response.headers.get("content-type") || "image/jpeg";
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    res.setHeader("Content-Type", contentType);
    res.send(buffer);
  } catch (err) {
    console.error("err:", err);
    res
      .status(500)
      .json({ error: "Internal server error", details: err.message });
  }
});

// FUNCTIONS ENDS : *******************************************************************************************************************

const PORT = process.env.PORT || 2450;
app.listen(PORT, () => console.log(`Node app listening on port ${PORT}`));
