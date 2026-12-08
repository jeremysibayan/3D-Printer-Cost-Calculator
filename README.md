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

Frontend Testing

Install testing dependencies:
npm install -D jest jest-environment-jsdom @testing-library/react @testing-library/jest-dom @playwright/test

Install Playwright browsers:
npx playwright install

Run unit and integration tests:
npx jest --runInBand

Run tests with coverage:
npx jest --runInBand --coverage --coverageReporters=text

Run coverage even if tests fail:
npx jest --runInBand --coverage --coverageThreshold="{}" --coverageReporters=text

Unit tests are located in:
src/tests/unitTests/

Integration tests are located in:
src/tests/integration/

End-to-end tests are located in:
src/tests/endToEndTests/

Start the backend before running end-to-end tests:
python -m uvicorn main:app --reload --port 8000

Start the frontend in a separate terminal:
npm run dev

Run end-to-end tests:
npx playwright test

Set login credentials in PowerShell before running Playwright:
$env:TEST_USERNAME="your_username"
$env:TEST_PASSWORD="your_password"

Run Playwright tests:
npx playwright test

Run Playwright using specific browsers:
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
npx playwright test --project=mobile

Jest runs the unit and integration tests.
Playwright runs the end-to-end browser tests.

