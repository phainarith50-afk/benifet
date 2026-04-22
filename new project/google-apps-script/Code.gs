/**
 * Employee Benefits Management System - Google Apps Script Backend
 * 
 * Instructions:
 * 1. Create a new Google Sheet
 * 2. Create sheets named: 'StaffList', 'Claims', 'Users'
 * 3. Go to Extensions > Apps Script
 * 4. Paste this code
 * 5. Deploy > New Deployment > Web App
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 6. Copy the Web App URL and place it in the `data.js` file (API.scriptUrl)
 */

function doGet(e) {
  const action = e.parameter.action;
  
  if (action === 'staff') {
    return ContentService.createTextOutput(JSON.stringify(getStaffData()))
      .setMimeType(ContentService.MimeType.JSON);
  }
  
  if (action === 'claims') {
    return ContentService.createTextOutput(JSON.stringify(getClaimsData()))
      .setMimeType(ContentService.MimeType.JSON);
  }
  
  if (action === 'users') {
    return ContentService.createTextOutput(JSON.stringify(getUsersData()))
      .setMimeType(ContentService.MimeType.JSON);
  }
  
  return ContentService.createTextOutput(JSON.stringify({error: 'Invalid action'}))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;
    
    if (action === 'submitClaim') {
      const result = submitClaim(data.claim);
      return ContentService.createTextOutput(JSON.stringify(result))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    if (action === 'updateClaimStatus') {
      const result = updateClaimStatus(data.claimId, data.status, data.notes, data.reviewedBy);
      return ContentService.createTextOutput(JSON.stringify(result))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    if (action === 'uploadFile') {
      const result = uploadFile(data.filename, data.mimeType, data.base64Data);
      return ContentService.createTextOutput(JSON.stringify(result))
        .setMimeType(ContentService.MimeType.JSON);
    }
    if (action === 'saveStaff') {
      const result = saveStaff(data.member);
      return ContentService.createTextOutput(JSON.stringify(result))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    return ContentService.createTextOutput(JSON.stringify({error: 'Invalid action'}))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({error: error.toString()}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Helper to get Sheet data as objects
function getSheetData(sheetName) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  if (!sheet) return [];
  
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return []; // Only headers or empty
  
  const headers = data[0];
  const rows = [];
  
  for (let i = 1; i < data.length; i++) {
    const row = {};
    for (let j = 0; j < headers.length; j++) {
      row[headers[j]] = data[i][j];
    }
    rows.push(row);
  }
  return rows;
}

function getStaffData() {
  const raw = getSheetData('StaffList');
  // Map spreadsheet columns to JS object properties
  return raw.map(row => ({
    no: row['No.'],
    group: row['Employee Group'],
    id: row['ID Employee'],
    name: row['Name'],
    sex: row['Sex'],
    dob: row['Date of birth'],
    age: row['Age'],
    relationship: row['Relationship'],
    position: row['Position'],
    costCenter: row['Cost Center'],
    department: row['Department'],
    level: row['Level'],
    opdPackage: row['OPD Package']
  }));
}

function getClaimsData() {
  const raw = getSheetData('Claims');
  return raw.map(row => ({
    id: row['Claim ID'],
    group: row['Employee Group'],
    empId: row['ID Employee'],
    empName: row['Employee Name'],
    claimDate: row['Claim Date'],
    invoiceDate: row['Invoice Date'],
    category: row['Category'],
    subCategory: row['Sub-Category'],
    description: row['Description'],
    amount: row['Amount (USD)'],
    reimbursement: row['Reimbursement (USD)'],
    status: row['Status'],
    fileUrl: row['File URL'],
    notes: row['Notes'],
    submittedBy: row['Submitted By'],
    reviewedBy: row['Reviewed By'],
    reviewDate: row['Review Date']
  }));
}

function getUsersData() {
  const raw = getSheetData('Users');
  return raw.map(row => ({
    username: row['Username'],
    password: row['Password'],
    role: row['Role'],
    group: row['Employee Group'],
    empId: row['ID Employee']
  }));
}

function submitClaim(claim) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Claims');
  
  let fileUrl = claim.fileUrl || '';
  if (claim.fileData) {
    const uploadResult = uploadFile(claim.fileName, claim.fileMimeType, claim.fileData);
    if (uploadResult.success) {
      fileUrl = uploadResult.url;
    } else {
      fileUrl = 'Error: ' + uploadResult.error;
    }
  }
  
  // Generate Claim ID (e.g., CLM-001)
  const lastRow = sheet.getLastRow();
  let nextIdNum = 1;
  if (lastRow > 1) {
    const lastId = sheet.getRange(lastRow, 1).getValue();
    const match = String(lastId).match(/CLM-(\d+)/);
    if (match) nextIdNum = parseInt(match[1], 10) + 1;
  }
  const claimId = 'CLM-' + String(nextIdNum).padStart(3, '0');
  
  // Append row matching the headers
  sheet.appendRow([
    claimId,
    claim.group,
    claim.empId,
    claim.empName,
    claim.claimDate,
    claim.invoiceDate,
    claim.category,
    claim.subCategory,
    claim.description,
    claim.amount,
    claim.reimbursement,
    'Pending', // Default status
    fileUrl,
    '', // Notes empty initially
    claim.submittedBy,
    '', // Reviewed by
    ''  // Review date
  ]);
  
  claim.id = claimId;
  claim.status = 'Pending';
  claim.fileUrl = fileUrl;
  return claim;
}

function updateClaimStatus(claimId, status, notes, reviewedBy) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Claims');
  const data = sheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === claimId) { // Column A is Claim ID
      const rowNum = i + 1;
      const reviewDate = new Date().toISOString().split('T')[0];
      
      // Update specific columns
      sheet.getRange(rowNum, 12).setValue(status);      // Column L: Status
      sheet.getRange(rowNum, 14).setValue(notes);       // Column N: Notes
      sheet.getRange(rowNum, 16).setValue(reviewedBy);  // Column P: Reviewed By
      sheet.getRange(rowNum, 17).setValue(reviewDate);  // Column Q: Review Date
      
      return { success: true, claimId, status, notes, reviewedBy, reviewDate };
    }
  }
  throw new Error('Claim not found');
}

function saveStaff(member) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('StaffList');
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  
  // Calculate Age if DOB is provided
  if (member.dob) {
    const dob = new Date(member.dob);
    const ageDifMs = Date.now() - dob.getTime();
    const ageDate = new Date(ageDifMs);
    member.age = Math.abs(ageDate.getUTCFullYear() - 1970);
  }
  
  // Find if exists
  let rowIndex = -1;
  for (let i = 1; i < data.length; i++) {
    const rId = String(data[i][2]); // Column C is ID Employee
    const rName = String(data[i][3]).toLowerCase(); // Column D is Name
    if (rId === String(member.id) && rName === String(member.name).toLowerCase()) {
      rowIndex = i + 1; // +1 because rows are 1-indexed
      break;
    }
  }
  
  const newRow = [
    member.no || (rowIndex === -1 ? data.length : data[rowIndex-1][0]),
    member.group,
    member.id,
    member.name,
    member.sex,
    member.dob,
    member.age || '',
    member.relationship,
    member.position || '-',
    member.costCenter,
    member.department,
    member.level || '-',
    member.opdPackage || '-'
  ];

  if (rowIndex > -1) {
    // Update existing
    sheet.getRange(rowIndex, 1, 1, newRow.length).setValues([newRow]);
    return { success: true, action: 'updated', member: member };
  } else {
    // Append new
    sheet.appendRow(newRow);
    return { success: true, action: 'added', member: member };
  }
}

/**
 * Handles file upload to Google Drive
 * Note: You should create a specific folder in Drive and get its ID
 * and paste it here if you want files stored in a specific place.
 */
function uploadFile(filename, mimeType, base64Data) {
  try {
    const blob = Utilities.newBlob(Utilities.base64Decode(base64Data), mimeType, filename);
    
    // Save to specific folder
    const folder = DriveApp.getFolderById('1zSC0oX0JXDSXGbYmcDp4asJ9Q3jF1P9U');
    const file = folder.createFile(blob);
    
    // Set sharing so anyone with link can view (needed for UI to display it)
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    
    return { success: true, url: file.getUrl() };
  } catch (error) {
    return { success: false, error: error.toString() };
  }
}

/**
 * RUN THIS FUNCTION ONCE to set up the Google Sheet structure
 * In the Apps Script editor, select 'setupSheets' from the dropdown and click 'Run'
 */
function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // 1. Setup StaffList Sheet
  let staffSheet = ss.getSheetByName('StaffList');
  if (!staffSheet) {
    staffSheet = ss.insertSheet('StaffList');
  }
  const staffHeaders = [
    'No.', 'Employee Group', 'ID Employee', 'Name', 'Sex', 
    'Date of birth', 'Age', 'Relationship', 'Position', 
    'Cost Center', 'Department', 'Level', 'OPD Package'
  ];
  staffSheet.getRange(1, 1, 1, staffHeaders.length).setValues([staffHeaders])
    .setFontWeight('bold')
    .setBackground('#d9d2e9');
  staffSheet.setFrozenRows(1);
  
  // 2. Setup Claims Sheet
  let claimsSheet = ss.getSheetByName('Claims');
  if (!claimsSheet) {
    claimsSheet = ss.insertSheet('Claims');
  }
  const claimsHeaders = [
    'Claim ID', 'Employee Group', 'ID Employee', 'Employee Name', 
    'Claim Date', 'Invoice Date', 'Category', 'Sub-Category', 
    'Description', 'Amount (USD)', 'Reimbursement (USD)', 'Status', 
    'File URL', 'Notes', 'Submitted By', 'Reviewed By', 'Review Date'
  ];
  claimsSheet.getRange(1, 1, 1, claimsHeaders.length).setValues([claimsHeaders])
    .setFontWeight('bold')
    .setBackground('#cfe2f3');
  claimsSheet.setFrozenRows(1);
  
  // 3. Setup Users Sheet
  let usersSheet = ss.getSheetByName('Users');
  if (!usersSheet) {
    usersSheet = ss.insertSheet('Users');
  }
  const usersHeaders = [
    'Username', 'Password', 'Role', 'Employee Group', 'ID Employee'
  ];
  usersSheet.getRange(1, 1, 1, usersHeaders.length).setValues([usersHeaders])
    .setFontWeight('bold')
    .setBackground('#ead1dc');
  usersSheet.setFrozenRows(1);
  
  // Remove default "Sheet1" if it's empty and we created new ones
  const defaultSheet = ss.getSheetByName('Sheet1');
  if (defaultSheet && ss.getSheets().length > 1) {
    const data = defaultSheet.getDataRange().getValues();
    if (data.length === 1 && data[0][0] === "") {
      ss.deleteSheet(defaultSheet);
    }
  }
  
  SpreadsheetApp.getUi().alert('Success! Sheets have been set up with headers.');
}
