# EDU GAME HUB — Firebase setup

## Firebase project
Project ID: `edu-game-hub-43fac`

## Firestore
Publish the contents of `firestore.rules` in Firebase Console → Firestore Database → Rules.

## Authentication
Enable **Email/Password** and **Anonymous** providers in Firebase Authentication → Sign-in method.
- Email/Password: teacher registration and login.
- Anonymous: student joining a room without creating an account.

## Room flow
Open `rooms.html`. Teachers register/login, create a room with an 8-character code (minimum 6), and share the generated link. Students open the link, enter their name, and join. The member list updates live through Firestore snapshots.

## Important
This is the first shared-room foundation. Existing teacher accounts stored in browser localStorage are not migrated and must be re-registered using Firebase Authentication. Never store passwords in localStorage. Review rules and test with separate teacher/student browser sessions before classroom use.
