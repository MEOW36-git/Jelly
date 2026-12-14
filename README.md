Jelly

This is Jelly, an AI-generated web proxy.
It is focused on browsing the web privately, and is also very useful for bypassing web filters to provide ultimate freedom.

Table of Contents

• 1. How to Deploy in GitHub Codespaces
• 2. How to Create Multiple Instances at Once
• 3. How to Stop a Server
• 4. Credits

•1. How to Deploy in GitHub Codespaces

1. Open this repository on GitHub and click Code → Codespaces → Create codespace on main.
2. Wait for the Codespace environment and terminal to finish loading.
3. Install the required dependencies (if not already installed)

npm install

4. Start the Jelly server
(Optional) To run it in the background and save output to terminal.log:

nohup node server.mjs > terminal.log 2>&1 &

6. Open the Ports tab in your Codespace, find the port your server is running on (e.g., 3000 or 8080), set its visibility to Public if needed, and click the Globe (Open in Browser) icon.

•2. How to Create Multiple Instances at Once

You can run multiple independent Jelly instances simultaneously on different ports:
1. Open a new terminal tab in your Codespace (Ctrl + Shift + 5 or click the + icon in the Terminal panel).
2. Start a second instance on a different port by passing a custom PORT environment variable

PORT=3001 node server.mjs

3. Repeat with another port number (e.g., PORT=3002, PORT=3003) for each additional instance you want to run.
4. Check the Ports tab to access each forwarded URL individually.

•3. How to Stop a Server

Depending on how you started Jelly, use one of the following methods:
• Using the built-in stop script

node stop.mjs

• If running in the foreground in your active terminal:
Press Ctrl + C to terminate the process immediately.
• If running in the background via PID file or process name

kill $(cat .jelly.pid)

(Or force-stop all Node processes if needed: pkill -f server.mjs)

•4. Credits

Thanks to [MercuryWorkshop] (https://github.com/MercuryWorkshop/) for making [Scramjet] (https:github.com/MercuryWorkshop/Scramjet/)
Thanks to [Ryan Dahl] (https://www.google.com/search?q=Ryan+Dahl&rlz=1CAUYOS_enNL1228&oq=Ryan+Dahl&gs_lcrp=EgZjaHJvbWUyBggAEEUYOdIBBzQzN2owajeoAgCwAgA&sourceid=chrome&source=chrome.ob&ie=UTF-8&safe=active&ssui=on) for making [Node.js] (https://nodejs.org)
Thanks to Github for making [Github Copilot] (https://github.com/features/copilot)
And last but absolutely not least, Thank you, Mizuki, for being in my life. You were the best.

-MEOW

