import express from 'express';
import path from 'path';
import cookieParser from 'cookie-parser';
import logger from 'morgan';
import sessions from 'express-session';
import models from "./models.js";

import WebAppAuthProvider from 'msal-node-wrapper';

const authConfig = {
    auth: {
        clientId: "dfdf32a9-a256-4f4d-ae46-ee6b307e34c5",
        authority: "https://login.microsoftonline.com/f6b6dd5b-f02f-441a-99a0-162ac5060bd2",
        // client secret redacted for privacy
        redirectUri: "/redirect"
        // https://final-project-group5-its0.onrender.com/redirect
    },
    system: {
    	loggerOptions: {
        	loggerCallback(loglevel, message, containsPii) {
            	console.log(message);
        	},
        	piiLoggingEnabled: false,
        	logLevel: 3,
    	}
	}
    
};

import usersRouter from './routes/users.js';
import postsRouter from './routes/post.js';
import friendsRouter from './routes/friends.js';
import friendCalendarsRouter from './routes/friendCalendars.js';

import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

var app = express();

app.enable('trust proxy');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

const oneDay = 1000 * 60 * 60 * 24
app.use(sessions({
    // secret redacted
    // secret: "",
    saveUninitialized: true,
    cookie: {maxAge: oneDay},
    resave: false
}))


const authProvider = await WebAppAuthProvider.WebAppAuthProvider.initialize(authConfig).then(authProvider => {
    app.use(authProvider.authenticate());

    app.get('/auth-status', (req, res) => {
        res.json({
            isAuthenticated: req.session.isAuthenticated || false,
            user: req.session.user || null
        });
    });

    app.get('/signin', (req, res, next) => {
        return req.authContext.login({
            postLoginRedirectUri: "/", // redirect here after login
            redirectUri: "/" // added redirect uri
        })(req, res, next);

    });
    app.get('/signout', (req, res, next) => {
        return req.authContext.logout({
            postLogoutRedirectUri: "/", // redirect here after logout
        })(req, res, next);

    });

    // Populate session with user data 
    app.use(async (req, res, next) => {
        req.models = models;
        
        if (req.authContext && req.authContext.isAuthenticated()) {
            const username = req.authContext.getAccount().username;
            
            let user = await models.User.findOne({ username });

            if (!user) {
                const newUser = new models.User({
                    username: username,
                    friendsID: [],
                    friendRequestSent: [],
                    friendRequestReceived: []
                });
                await newUser.save();
                user = newUser
                console.log('Automatically created user:', username);
            }
            req.session.isAuthenticated = true;
            if (user) {
                req.session.user = {
                    _id: user._id,
                    username: user.username
                };
            }
        } else {
            // User is not authenticated
            req.session.isAuthenticated = false;
            req.session.user = null;
        }
        
        next();
    });
    
    app.use('/users', usersRouter);
    app.use('/posts', postsRouter);
    app.use('/friends', friendsRouter);
    app.use('/friend-calendars', friendCalendarsRouter);
});

export default app;
