# Google Apps Script contact form setup

This script sends messages submitted through the Shah ZAK. portfolio contact form to **kirmanizubair@gmail.com**.

## 1. Create the Apps Script project

1. Sign in to the Google account that owns **kirmanizubair@gmail.com**.
2. Open https://script.google.com/home/start
3. Create a **New project**.
4. Open the `Code.gs` file in this repository:
   https://github.com/kirmani25/kirmani25.github.io/blob/main/google-apps-script/Code.gs
5. Copy its full contents into the Apps Script editor, replacing the starter code.
6. Save the project.

## 2. Deploy it as a web app

1. Click **Deploy → New deployment**.
2. Click the gear beside **Select type**, then choose **Web app**.
3. Set **Execute as** to **Me**.
4. Set **Who has access** to **Anyone** so visitors can submit the public form.
5. Click **Deploy**.
6. Review the requested permission and authorize the script to send email from your Google account.
7. Copy the Web app URL. It must end in `/exec`.

Google's official instructions: https://developers.google.com/apps-script/guides/web

## 3. Send the deployment URL back here

Paste the complete `https://script.google.com/macros/s/.../exec` URL into ChatGPT. I will connect it to the portfolio form and remove the old FormSubmit endpoint.

## 4. Test

After the website is connected, submit a test enquiry using an email address you can access. Check the inbox and spam folder for the message. Replies to the notification will go to the visitor's email address.

**Important:** The script runs as your Google account and sends email using Google Apps Script's Mail service. Google applies daily sending quotas. Anyone can access the public web app URL, so keep the honeypot and basic submission cooldown in place.
