import React from 'react';
import { redirect } from 'next/navigation';

export default function PresentationsDirectRedirect() {
  redirect('/secretariat/registres?tab=presentations');
}
