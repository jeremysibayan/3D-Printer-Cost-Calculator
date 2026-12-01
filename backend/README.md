# This is a read me for the 3D printer cost calculator web project
# Below are instructions on how to run the backend portion
1 - Be in the directory "...\3D-Printer-Cost-Calculator\backend\"

2 - Run command "uv sync" to install all dependencies. Virtual environment ".venv" should be created

3 - Ensure that you are using python interpreter located at "3D-Printer-Cost-Calculator\backend\.venv\python.exe",  

4 - Still in the "backend" folder, use the following command: "uvicorn app.main:app --reload --app-dir src"

5 - Enter the following link into your browser to view the backend: "http://127.0.0.1:8000/docs"
        (i) Register a test account under /api/users
        (ii) Login into the account under /api/auth/login. It will return an access token
        (iii) Authorize the account by pasting the token using the button at the top of the swagger page
        (iv) Play around with the now unlocked endpoints if you'd like

6 - Run command "uv add httpx" and "uv run pytest -v" to run unit tests

