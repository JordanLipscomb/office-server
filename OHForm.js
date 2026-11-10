import express from 'express'
import path from 'path'
import bodyParser from 'body-parser'
import nodemailer from 'nodemailer'
import fs from 'fs'
import { readFile } from 'fs/promises'
import { exec } from 'child_process'

const app = express()
const port = 3000
let personnel

// Middleware to parse the body of POST requests
app.use(bodyParser.urlencoded({ extended: true }))

// Serve the HTML form
app.get('/officehours', async (req, res) => {
    try {
        readSGData()
        // Get personnel data from json file
        personnel = readPersonnelData()
        // Read the HTML file
        const htmlInit = await readFile(path.join(path.resolve() + '/index.html'), 'utf8')
        // Inject the personnel.json list into the HTML
        let modifiedHtmlInit = htmlInit.replace('<!--PERSONNEL_LIST-->', generateDropdownOptions(personnel))
        // Send the modified HTML with injected data
        res.send(modifiedHtmlInit)
    } catch (err) {
        console.error('OH GET:', err)
        throw err
    }
})

// Handle form submission and send email
app.post('/officehours', async (req, res) => {
    try {
        // Get personnel and SG data from json files
        personnel = readPersonnelData()
        // Extract Credentials
        let sGdata = readSGData()
        // Parse form data from request HTML body
        const {
            NID,
            name,
            selectPerson,
            message
        } = req.body
        // Validate form data
        const trimmedFormData = {
            NID: NID.trim(),
            name: name.trim(),
            message: message.trim()
        }
        console.log (trimmedFormData)
        const validationError = validateFormData(trimmedFormData.NID, trimmedFormData.name, selectPerson, trimmedFormData.message)
        if (validationError) {
            // Read the HTML file
            const htmlErr = await readFile(path.join(path.resolve() + '/index.html'), 'utf8')
            // Inject form validation
            let modifiedHtmlErr = htmlErr.replace('<!--injValid-->', validationError)
            // Inject the personnel.json list into the HTML
            modifiedHtmlErr = modifiedHtmlErr.replace('<!--PERSONNEL_LIST-->', generateDropdownOptions(personnel))
            // Inject previously entered form values
            if (trimmedFormData.NID !== undefined) {
            modifiedHtmlErr = modifiedHtmlErr.replace(`name="NID" placeholder="ab123456"`, `name="NID" value="${trimmedFormData.NID}" placeholder="ab123456"`)
            }
            if (trimmedFormData.name !== undefined) {
            modifiedHtmlErr = modifiedHtmlErr.replace(`name="name" placeholder="Jane Doe"`, `name="name" value="${trimmedFormData.name}" placeholder="Jane Doe"`)
            }
            if (trimmedFormData.message !== undefined) {
            modifiedHtmlErr = modifiedHtmlErr.replace(`<textarea id="message" name="message" placeholder="Describe what you want to discuss." maxlength="250"></textarea>`, `<textarea id="message" name="message" placeholder="Describe what you want to discuss." maxlength="250">${trimmedFormData.message}</textarea>`)
            }
            // Form validation error messages
            const formError = console.error('Form data error:', modifiedHtmlErr)
            // Send form error message
            res.send(modifiedHtmlErr)
            throw formError
        }
        // Get current server time
        let serverTime = await getCurrentTime()
        // Find personnel email based on the person selected from the form.
        let selectedPerson = findPersonnelEmail(selectPerson)
        // Compose email
        const mailOptions = {
            from: 'gaim-no-reply@ucf.edu',
            to: `${selectedPerson}`,
            cc: `${NID}@ucf.edu`,
            subject: 'Office Hours Sign-in',
            html: `
                <body style="display: flex; flex-direction: column; align-items: center;">
                    <div style="text-align: left;">
                        <p><strong>NID:</strong> ${NID}</p>
                        <p><strong>Name:</strong> ${name}</p>
                        <p><strong>Topic:</strong> ${message}</p>
                        <p style="padding-top: 20px; font-size: .75rem;">${serverTime}</p>
                    </div>
                </body>
            `
        }
        // Set up Nodemailer transporter
        const transporter = nodemailer.createTransport({
            host: 'smtp.sendgrid.net',
            port: 587,
            // port: 25,
            auth: {
                user: sGdata.sGuser,
                pass: sGdata.sGpass
            },
            secure: false,
            tls:{
                rejectUnauthorized: false
            }
        })
        // Send email
        await transporter.sendMail(mailOptions)
        // Send HTML file as response to user
        const sendHtml = await readFile(path.join(path.resolve() + '/emailSent.html'), 'utf8')
        res.send(sendHtml)
        // Checks what data is used to send the e-mail in the browser.
        //res.send(mailOptions)
    } catch (err) {
        console.error('OH POST', err)
        throw err
    }
})

// Validate form data
function validateFormData(NID, name, selectPerson, message) {
    try {
        const nidPattern = /^[a-z]{2}\d{6}$/
        if (!nidPattern.test(NID)) {
            return `<p class="formERR injname">* Your NID must be 2 letters followed by 6 numbers. *</p>`
        }
        if (typeof name !== 'string' || name.length > 40 || name.length < 1) {
            return `<p class="formERR injname">* Your Name must be between 1 and 40 characters long. *</p>`
        }
        if (selectPerson === 'defa1') {
            return `<p class="formERR injname">* Please select a professor. *</p>`
        }
        if (typeof message !== 'string' || message.length < 1 || message.length > 250) {
            return `<p class="formERR injname">* A topic is required and must be no more than 250 characters. *</p>`
        }
        return null
    } catch (err) {
        console.error('Form validate:', err)
        throw err
    }
}

// Read the list of personnel from the JSON file asynchronously
function readPersonnelData() {
    try {
        const personnelData = fs.readFileSync(path.join(path.resolve() + '/personnel.json'), 'utf8')
        // Return pasrsed personnel data
        return JSON.parse(personnelData)
    } catch (err) {
        console.error('Personnel read', err)
        throw err
    }
}

// Read the list sendGrid credentials from the JSON file asynchronously
function readSGData() {
    try {
         // Read json file of sendGrid credentials
         const OHsendGridData = fs.readFileSync(path.join(path.resolve(), '/UCFtheme/OHsendGrid.json'), 'utf8');
        //  Return pasrsed SG data
        //  console.log(OHsendGridData)
         return JSON.parse(OHsendGridData)
    } catch (err) {
        console.error('SG Data read', err)
        throw err
    }
}

// Generate the dropdown options
function generateDropdownOptions(personnel) {
    try {
        let optionsHtml = ''
        let allPersonnel = []
        //Parse the data from each group and collect their ohID and first/last name
        for (const groupName in personnel) {
            if (personnel.hasOwnProperty(groupName)) {
                const group = personnel[groupName]
                 // Handle exceptions for the "Default" group
                 if (groupName === "Default") {
                    group.forEach(personnel => {
                        allPersonnel.push({
                            ohID: personnel.ohID,
                            fullName: `${personnel.firstName} ${personnel.lastName}`
                        })
                    })
                } else {
                    // Process other groups normally
                    group.forEach(personnel => {
                        allPersonnel.push({
                            ohID: personnel.ohID,
                            fullName: `${personnel.lastName}, ${personnel.firstName}`
                        })
                    })
                }
            }
        }
        // Sort the names alphabetically in a new array
        allPersonnel.sort((a, b) => a.fullName.localeCompare(b.fullName))
        // Generate sorted list for the html injection
        allPersonnel.forEach(person => {
            optionsHtml += `<option value="${person.ohID}">${person.fullName}</option>`
        })
        return optionsHtml
    } catch (err) {
        console.error('Personnel dropdown', err)
        throw err
    }
}

// Find the personnel email based on their ohID
function findPersonnelEmail(ohID){
    try {
        // Search through each category of personnel
        for (const groupName in personnel) {
            if (personnel.hasOwnProperty(groupName)) {
                const group = personnel[groupName]
                // Search within each category for the ohID
                const personFind = group.find(person => person.ohID === ohID)
                // If found, return the email
                if (personFind) {
                    return personFind.email
                }
            }
        }
        // If no match found, throw an error
        throw new Error('No email found')
    } catch (err) {
        console.error('Personnel email', err)
        throw err
    }
}

// Get the current time the e-mail was sent from the server.
async function getCurrentTime() {
    return new Promise((resolve, reject) => {
        exec('date', (error, stdout, stderr) => {
            if (error) {
                reject(new Error(`Server time error: ${error}`))
                return
            }
            // Parse the output to extract the current time
            const currentTime = stdout.trim()
            // Resolve the promise with the current time
            resolve(currentTime)
        })
    })
}

// Start the server
app.listen(port, () => {
    console.log(`Server running at https://net5056.gaim.ucf.edu/`)
})
