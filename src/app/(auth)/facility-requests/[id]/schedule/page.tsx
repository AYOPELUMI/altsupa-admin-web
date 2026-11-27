"use client"
import React, { useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import ScheduleTab from '../ScheduleTab';



const LoanApplicationRepaymentSchedulesPage: React.FC = () => {
    const { id } = useParams();
    return <ScheduleTab id={id as string} />
};

export default LoanApplicationRepaymentSchedulesPage;

