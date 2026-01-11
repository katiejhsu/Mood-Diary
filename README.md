# Project Description
By: Brandon Kim, Julie Ganbold, Katie Hsu, Teresa Wang
Web Link: https://final-project-group5-its0.onrender.com/

## Who is our target audience?
Our application is designed to focus on young adults and adolescents who want a simple and social way of tracking their emotions and connecting with friends on a genuine, mental-health-positive level. We want to create an application where users can log their daily moods with colors and short phrases. Users can look back at their inputs from previous days, turning their emotional experiences into a visual calendar. Whether it’s expressing disdain for an upcoming exam or celebrating a happy moment, we want to make emotional reflection quick but also expressive.

In addition to this “calendar-of-reflection”, we want to create a space where users can share their moods with their friends in a low-pressure environment. Our application aims to create more meaningful connections where users can check in on each other and feel seen. Our application will allow users to view and compare mood calendars, but also provide opportunities to react, comment, and message their friends, helping strengthen connections between friends and groups.


## Why does our audience want to use our application? 
In a world where most social media creates pressure by focusing largely on validation through likes and follower counts, our platform simply has the aim to connect friends through the sharing of emotions. This alleviates the pressure of having to curate the perfect feed, and allows friends to see a genuine side of the user. Additionally, this app can help those struggling with their mental health, by giving them an outlet to express their feelings to people they feel safe with. There isn’t an emotion sharing app for specifically young adults that is currently popular, so we hope to create one that young adults would love to use.


## Why do you as developers want to build this application? 
As current college students with very busy lives, we wanted to create this emotion sharing app to not only document our feelings, but also as an easy way to connect further with friends. In this busy time in our lives with exams, job searching, and homework for classes, it can sometimes be hard to find time to interact with friends and check in with them, but this app will hopefully make it simple and quick to do this. This is a time where it is easy to feel overwhelmed by seeing other people’s successes, so this app is meant to have no competition, and just be solely an outlet to share emotions with friends.


# Technical Description
## Architectural Diagrams

<img width="711" height="417" alt="Architectural Diagrams-Page-1 drawio" src="https://github.com/user-attachments/assets/b608a9e4-f3ef-4376-9c40-eb2f4c472f05" />


## Data Flow
<img width="557" height="482" alt="Architectural Diagrams-Page-2 drawio" src="https://github.com/user-attachments/assets/7b7c1509-ccba-413e-a67e-60d5f49d151b" />

## Communication Type: 
We plan to use a hybrid model and use both REST API and websockets for communication. 

## Summary Table for User Stories

| Priority | User Description | Technical Implementation |
|-----------|------------------|---------------------------|
| **P0** | As a user I want to be able to create an account and log in/out of it. | Use Azure Authentication to authenticate users, and place them into our database. |
| **P0** | As a user I want to be able to log my daily moods through picking a color from a select few options and an optional short phrase/words. | When inputting a phrase and color, store the phrase as a String and the color as a hex code (also a String) into a "post" object which will be stored in a database. Users will be given a dropdown of 7 different colors to select from. |
| **P0** | As a user I want to be able to look back at a visual calendar to track my moods. | Store dates and times when users are inputting their daily moods as Date objects. Retrieve and return the data within the requested time period. Display the color and phrase onto a visual calendar. |
| **P1** | As a user I want to be able to organize my calendar by weeks, months, and years. | Same as before, just change the front end to split the days into weeks, months, and years. |
| **P1** | As a user I want to be able to select any color I want | Users will now be able to select colors from a pallete. They will still be stored as hexcodes |
| **P1** | As a user I want to delete my mood entry in case I make mistakes. | When deleting an entry, retrieve the mood document in MongoDB by its unique ID and the user’s ID, and then remove it from the database. |
| **P1** | As a user I want to send and receive friends requests. | When sending a friend request, retrieve both user IDs and update their IDs in a friend request array. |
| **P1** | As a user I want to view friends’ mood calendars. | Retrieve friend ID and return calendar data of that user. |
| **P1** | As a user I want to comment on my friends’ moods calendar. | Retrieve friends’ calendars by filtering on friends’ user ID and specific entry ID, then update the comments. |
| **P2** | As a user I want to receive notifications reminding me to log my moods every day. | Filter for users who have not logged today, and send a single push or in-app notification. Record in the database as “reminded”, and refresh status every day. |
| **P2** | As a user I want to edit my mood entry within the same day in case I make mistakes. | When editing an entry, compare the date stored in the database with the current local date from the user’s device. If they match, allow editing; otherwise, return an error. |
| **P2** | As a user I want to export and download my mood data. | When exporting data, filter by user ID and retrieve only their mood entries into a downloadable CSV/JSON file. |
| **P2** | As a user I want to personalize my interface with themes or color palettes. | When personalizing the interface, store their choice in the database, then update CSS variables or add a theme class to the HTML tag. |

## API Endpoints

POST /user/signup — Create a new user account.

POST /user/login — Log in an existing user using Azure Authentication.

POST /user/logout — Log out the currently authenticated user.

POST /posts/create — Create a new mood post (color + phrase).

GET /posts/view — Retrieve the user’s or friends’ mood posts.

POST /friend/request — Send or accept a friend request.

GET /friend/list — View the list of friends.

POST /comments/add — Add a comment to a friend’s mood post.

GET /comments/view — Retrieve comments for a given post.

## Database Schemas

- Users

    - userID (Number) — Unique ID for the user.

    - friendsID (Array of Numbers) — IDs of confirmed friends.

    - friendRequestSent (Array of Numbers) — IDs of users the current user sent requests to.

    - friendRequestReceived (Array of Numbers) — IDs of users who sent requests to the current user.

- Posts

    - userID (Number) — ID of the user who made the post.

    - postID (Number) — Unique ID for each post.

    - phrase (String) — Optional short phrase describing the mood.

    - color (String, hex code) — Color representing the mood (e.g., #FF5733).

    - likes (Array of Strings) — List of user IDs who liked the post.

    - date (Date) — Date and time of the mood entry.

    - comments (Array of Strings) — Comments associated with the post.


