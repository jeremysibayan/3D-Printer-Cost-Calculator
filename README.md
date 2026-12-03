# This is a read me for the 3D printer cost calculator web project: PrintCost
# Below are instructions on how to run the application
# This application uses docker to run
1 - Open a new terminal
    a - Change directory to "...\3D-Printer-Cost-Calculator"
    b - Ensure docker is running and run the following command: docker compose up -d --build
    
2 - Expect the following output
    ✔ Image postgres:17                            Pulled
    ✔ Image 3d-printer-cost-calculator-backend     Built
    ✔ Image 3d-printer-cost-calculator-frontend    Built
    ✔ Network 3d-printer-cost-calculator_default   Created
    ✔ Container printcost-db                       Healthy
    ✔ Container printcost-backend                  Started
    ✔ Container printcost-frontend                 Started 

3 - run command: docker compose ps
    a - Locate printcost-frontend's port #
        0.0.0.0:<PORT#>
    
4 - Enter the URL into your browser: http://localhost:<PORT#>

