import React from 'react';
import { FacultyDashboardPage } from '../../../src/pages/FacultyDashboardPage';

export default function FacultyDashboardAppRoute({ user }) {
  return <FacultyDashboardPage user={user} />;
}
