import React, { useEffect, useState } from 'react';
import Header from '../components/header';
import Sidebar from '../components/sidebar';
import Footbar from '../components/footbar';
import { Outlet, useNavigate, useLocation  } from 'react-router-dom';
import http from "../services/httpService";
import { jwtDecode } from "jwt-decode";
import auth from "../services/auth.js";
// import { NotificationProvider } from "./NotificationContext.jsx";

function App() {
  const navigate = useNavigate();
  const [activeSubMenu, setActiveSubmenu] = useState('');
  const [activeMenu, setActiveMenu] = useState('');
  const [loading, setLoading] = useState(false);
  const [isUpdate, setUpdate] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [release, setRelease] = useState([]);
  const location = useLocation(); // ✅

  // Function to update the active menu based on the current path
  const updateMenu = () => {
    // const currentPath = window.location.pathname;
    const currentPath = location.pathname; // ✅
    setActiveSubmenu(currentPath);

    // Map paths to active menu
    const pathToMenu = {
      '/': 'dashboard',
      '/faq_dashboard': 'dashboard',
      '/notifications': 'dashboard',
      '/folder_view': 'dashboard',
      '/imports': 'operations',
      '/patient_list': 'operations',
      '/form_patient': 'operations',
      '/assigned_patients': 'operations',
      '/patient_profile': 'operations',
      '/edit_patient': 'operations',
      '/response_patients': 'operations',
      '/appointment': 'operations',
      '/invitation': 'operations',
      '/pickdrop': 'operations',
      '/doctors_profile': 'operations',
      '/online_consultation': 'operations',
      '/add_faq': 'operations',


      '/invoice_attendant': 'invoices',
      '/hospital': 'invoices',
      '/medicine': 'invoices',
      '/tourism': 'invoices',
      '/hotel': 'invoices',
      '/transport': 'invoices',

      '/mail_template': 'configuration',
      '/sms_template': 'configuration',
      '/hospitals': 'configuration',
      '/company': 'configuration',
      '/reCaptcha': 'configuration',
      '/savePDFToDrive': 'configuration',
      '/doctype': 'configuration',
      '/logo': 'configuration',
      '/country': 'masterdata',
      '/states': 'masterdata',
      '/cities': 'masterdata',
      '/department': 'masterdata',
      '/release': 'masterdata',
      '/lengthofstay': 'masterdata',
      '/relation': 'masterdata',
      '/embassy': 'masterdata',
      '/job_title': 'masterdata',
      '/role': 'masterdata',
      '/status': 'masterdata',
      '/account_status': 'masterdata',
      '/access_status': 'masterdata',
      '/referredBy': 'masterdata',
      '/invoice_status': 'masterdata',
      '/currency': 'masterdata',
      '/payment_mode': 'masterdata',
      '/address_bank': 'masterdata',
      '/invoice_year_range': 'masterdata',
      '/age': 'masterdata',
      '/gender': 'masterdata',
      '/pick_drop': 'masterdata',
      '/faq_menu': 'masterdata',
      '/faq_categories': 'masterdata',
      '/users': 'manageusers',
      '/edit_user': 'manageusers',
      '/manage_roles': 'manageusers',
      '/view_profile': 'manageusers',
    };

    // Consolidate dynamic path patterns
    const dynamicPaths = {
      'manageusers': ['/edit_user', '/view_profile'],
      'operations': ['/patient_profile', '/edit_patient']
    };

    // Check which dynamic path category matches the current path
    const matchingCategory = Object.entries(dynamicPaths).find(([category, paths]) =>
      paths.some(pattern => currentPath.startsWith(pattern))
    );

    // Set the active menu based on the matching category or default to 'dashboard'
    setActiveMenu(matchingCategory ? matchingCategory[0] : pathToMenu[currentPath] || 'dashboard');
  };

  // Run updateMenu on initial render only
  useEffect(() => {
    updateMenu(); // Run this only when the component first mounts
  }, []);

  // // Run updateMenu whenever activeSubMenu changes
  // useEffect(() => {
  //   setLoading(true); // Start loader
  //   updateMenu();

  //   // Simulate loading finished after content is ready (e.g., after data fetch)
  //   setTimeout(() => {
  //     setLoading(false); // Stop loader
  //   }, 1000); // Adjust timing as needed
  // }, [activeSubMenu]);
  useEffect(() => {
    setLoading(true);
    updateMenu();
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  }, [location.pathname]); // ✅
  

  //If role Change then automatic will redirect on login page:-
  const token = auth.getUser();
  let decoded = "";
  if (token) {
    decoded = jwtDecode(token);
  }

  useEffect(() => {
    const checkUserRole = async () => {
      try {
        const response = await http.get('/userData'); // Replace with your API endpoint to get user data
        if (response.status === 200) {
          const user = response.data.userData;

          // Find the user by email
          const foundUser = user.find(ele => ele.user_email === decoded.user_email);

          if (foundUser) {
            // Check if role or access has changed
            if (
              decoded.user_role !== foundUser.user_role ||
              decoded.user_access !== foundUser.user_access
            ) {
              navigate('/logout'); // Redirect if the role has changed
            }
          } else {
            console.warn("User not found!");
          }
        }

        // // Check messages
        // await http.get('/fetch_emails'); // Replace with your API endpoint
        const releaseResponse = await http.get("/release");
        const notificationsResponse = await http.get("/notifications");
        const notificationsData = notificationsResponse.data.reverse();

        const filteredNotifications = (decoded.user_role === "Super Admin" || decoded.user_role === "Admin")
          ? notificationsData
          : notificationsData.filter(notification => notification.assign_to === decoded.user_name);

        setNotifications(filteredNotifications);
        setRelease(releaseResponse.data);
        setUpdate(false);

      } catch (error) {
        console.error('Failed to fetch user role:', error);
      }
    };

    // Start role checking interval
    const interval = setInterval(checkUserRole, 1000); // Check every 1 seconds

    return () => clearInterval(interval); // Cleanup interval on component unmount
  }, [activeSubMenu, isUpdate]); // Adjust dependency array as needed

  return (
    <>
      <Header setUpdate={setUpdate} setActiveSubmenu={setActiveSubmenu} activeSubMenu={activeSubMenu} notifications={notifications} setNotifications={setNotifications} />
      <Sidebar activeMenu={activeMenu} setActiveMenu={setActiveMenu} setActiveSubmenu={setActiveSubmenu} activeSubMenu={activeSubMenu} />
      {/* Only apply loader to main content */}
      <main className="main-content">
        {loading ? (
          <div className="text-center imw-component-loader">
            <div className="spinner-border" role="status">
              <span className="sr-only">Loading...</span>
            </div>
          </div>
        ) : (
          <Outlet />
        )}
      </main>
      <Footbar release={release} />
    </>
  );
}

export default App;

