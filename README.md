# This is a read me for the 3D printer cost calculator web project
# Below are instructions on how to run both the frontend and the backend
1 - Start up the backend. 
    a - Open README.md located at "...\3D-Printer-Cost-Calculator\backend\README.md".
    b - Follow steps 1-4.

2 - Open a new terminal 
    a - Do NOT close the terminal running the backend.
    b - Change directory to "...\3D-Printer-Cost-Calculator\frontend\"

3 - Install all necessary packages using the command: npm install

4 - Start up the frontend using the command: npm run start
    a - This should immediately open PrintCost in the browser.
    b - If not, there should be a URL to copy from the terminal that can be pasted into a browser.


# YOU CAN ALSO USE DOCKER TO BUILD THIS APPLICATION
1 - Open a new terminal
    a - Change directory to "...\3D-Printer-Cost-Calculator"
    b - run the following command: docker compose up -d --build
    
2 - Expect the following output
    ✔ Image 3d-printer-cost-calculator-backend     Built
    ✔ Image 3d-printer-cost-calculator-frontend    Built
    ✔ Network 3d-printer-cost-calculator_default   Created
    ✔ Container printcost-backend                  Started
    ✔ Container printcost-frontend                 Started

3 - run command: docker compose ps
    a - Locate printcost-frontend's port #
        0.0.0.0:<PORT#>
    
4 - Enter the URL into your browser: http://localhost:<PORT#>

