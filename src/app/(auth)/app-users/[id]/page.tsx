"use client"

import React from 'react';
import mockAppUsers from '@/lib/mockAppUsers';
import AppUserDetailClient from '@/components/AppUserDetailClient';
import AppUsers from '../AppUser';
import { UserProvider } from '../../user-management/users/context/userContextProvider';


export default function AppUserDetailPage() {


  return (
    <UserProvider>

      <AppUsers />
    </UserProvider>);
}
