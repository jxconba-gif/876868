@echo off
echo Initializing Git repository...
git init
git add .
git commit -m "Initial commit of PetLove platform with Supabase integration"
git branch -M main
git remote add origin https://github.com/jxconba-gif/petrunjianyouxi.git
echo Pushing to GitHub...
git push -u origin main
pause
