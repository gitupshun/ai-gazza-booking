# 🚀 AI Gazza Deployment Guide

## Quick Deployment Steps

### Option 1: Render.com (Recommended)

1. **Go to [render.com](https://render.com)** and create free account
2. **Connect your GitHub** (or upload files directly)
3. **Create new Web Service**
4. **Configure:**
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
   - Environment: `Node`
5. **Add Environment Variables:**
   ```
   NODE_ENV=production
   PORT=10000
   TIMEZONE=Australia/Brisbane
   SALON_NAME=INCH
   AGENT_NAME=AI Gazza
   OPENING_HOURS_JSON={"tue":[9,18],"wed":[9,18],"thu":[9,18],"fri":[9,18],"sat":[8,14]}
   ```

6. **Deploy!** You'll get a URL like: `https://ai-gazza-xyz.onrender.com`

### Option 2: Railway.app

1. **Go to [railway.app](https://railway.app)**
2. **Deploy from GitHub or upload**
3. **Configure variables** same as above
4. **Get your URL**

### Option 3: Vercel

1. **Go to [vercel.com](https://vercel.com)**
2. **Upload your project**
3. **Configure as Node.js app**
4. **Set environment variables**

## After Deployment

### Step 1: Test Your Deployment

Visit these URLs (replace with your actual URL):
- `https://your-url.com/health` - Should show "healthy"
- `https://your-url.com/` - Should show AI Gazza status

### Step 2: Update Vapi Tools

1. **Copy** `vapi/tools.save_booking.json`
2. **Replace** `YOUR_DEPLOY_URL` with your actual URL
3. **Paste into Vapi** as a new tool
4. **Repeat** for `tools.finalise_ticket.json`

### Step 3: Configure Vapi Nodes

1. **Copy prompts** from `vapi/node_prompts.md`
2. **Create nodes** in Vapi:
   - Intro Node
   - Caller Details Node  
   - Booking Node
   - Summary Node
3. **Connect the flow**

### Step 4: Add Integrations (Optional)

Add these to your hosting environment variables:
```
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/xxx/yyy/zzz
STAFF_MOBILE=04XXXXXXXX
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_FROM=your_number
```

## Troubleshooting

**If deployment fails:**
1. Check the build logs
2. Make sure all dependencies are in package.json
3. Try the fallback start script

**If Vapi can't reach your server:**
1. Make sure URL is public (not localhost)
2. Check HTTPS is enabled
3. Test endpoints manually first

**Need help?**
- Check the main README.md
- Test locally first with `npm start`
- Make sure your URL is accessible from the internet

## Success! 🎉

Once deployed, you have:
- ✅ Professional AI booking system
- ✅ Staff dashboard at `/dashboard`
- ✅ Ready for Vapi integration
- ✅ Scalable and maintainable

Your AI Gazza is ready to take bookings!
