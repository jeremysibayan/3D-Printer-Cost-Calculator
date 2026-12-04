"use client";
//responsible for requesting user data and displaying it
import React, { useEffect, useState } from 'react';
import api from '../api/api';

const UserProfile = () => {
    //Represents user profile: user-> current user info; setUser-> changes the value of user
    const [user, setUser] = useState(null); 

    //Run instructions under after component appears on the screen  
    useEffect(() => {
        const fetchUser = async () => {
            //Retrieve saved login token from browser
            const token = window.localStorage.getItem('token');
            //Send get response to the backend
            const response = await api.get('/users/me', {
                headers: { Authorization: `Bearer ${token}` },
            });
            //Update user with acquired backend response
            setUser(response.data);
        };
        //Runs the function
        fetchUser();
    }, []); //Means function only runs once


    return user ? (
        <div>
        <h2>{user.name}</h2>
        </div>
    ) : (
        <p>Loading...</p>
    );
    };

    export default UserProfile;