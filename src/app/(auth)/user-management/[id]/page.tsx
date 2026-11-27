"use client"

import React from "react";
import RoleUsers from "./RoleUsers";
import { UserProvider } from "../users/context/userContextProvider";
import { useParams } from "next/navigation";

export default function IndividualUserManagement() {
  const params = useParams();
  const id = params?.["id"] || "";

  return (
    <UserProvider>
      <RoleUsers id={id as string} />
    </UserProvider>
  );
}