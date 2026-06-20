import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import auth from "../services/auth.js";

function Sidebar({ activeMenu, activeSubMenu, setActiveMenu, setActiveSubmenu }) {
    const handleSubMenuClick = (path, menu) => {
        setActiveSubmenu(path);
        setActiveMenu(menu);
    };

    //http import page routing condition
    const token = auth.getUser();
    let decoded = "";
    if (token) {
        decoded = jwtDecode(token);
    }

    return (
        <div className="menu">
            <div className="main-menu">
                <div className="scroll">
                    <ul className="list-unstyled">
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager", "Hospital Coordinator", "Medical Assistant"].includes(decoded.user_role) &&
                            <li className={`${activeMenu === 'dashboard' ? 'active' : ''}`}>
                                <a href="#dashboard-submenu">
                                    <i className="far fa-hospital-user"></i>Dashboard
                                </a>
                            </li>
                        }

                        {
                            decoded && ["Super Admin", "Admin", "Data Manager", "Hospital Coordinator", "Medical Assistant", "Patient", "Doctor", "Viewer"].includes(decoded.user_role) &&
                            <li className={`${activeMenu === 'operations' ? 'active' : ''}`}>
                                <a href="#operations">
                                    <i className="icon-Operations-1"></i> Operation
                                </a>
                            </li>
                        }

                        {
                            decoded && ["Super Admin", "Admin", "Data Manager", "Hospital Coordinator", "Medical Assistant", "Patient", "Doctor", "Viewer"].includes(decoded.user_role) &&
                            <li className={`${activeMenu === 'invoices' ? 'active' : ''}`}>
                                <a href="#invoices-submenu">
                                    <i className="far fa-file-invoice"></i> Invoice
                                </a>
                            </li>
                        }

                        {
                            decoded && ["Super Admin", "Admin"].includes(decoded.user_role) &&
                            <li className={`${activeMenu === 'masterdata' ? 'active' : ''}`}>
                                <a href="#master-data">
                                    <i className="icon-Master-Data-1"></i> Master Data
                                </a>
                            </li>
                        }

                        {
                            decoded && ["Super Admin"].includes(decoded.user_role) &&
                            <li className={`${activeMenu === 'configuration' ? 'active' : ''}`}>
                                <a href="#configurations">
                                    <i className="icon-Configuration-1"></i> Configuration
                                </a>
                            </li>
                        }

                        {
                            decoded && ["Super Admin", "Admin"].includes(decoded.user_role) &&
                            <li className={`${activeMenu === 'manageusers' ? 'active' : ''}`}>
                                <a href="#manage-users">
                                    <i className="fal fa-user-cog"></i> Manage User
                                </a>
                            </li>
                        }
                    </ul>
                </div>
            </div>
            <div className="sub-menu">
                <div className="scroll">
                    <ul className="list-unstyled" id="dashboard-submenu" data-link="dashboard-submenu">
                        <li className={activeSubMenu === '/' ? 'active' : ''}>
                            <Link to="/" onClick={() => handleSubMenuClick('dashboard')}>
                                <i className="far fa-procedures al-small"></i><span className="d-inline-block">Overall Status</span>
                            </Link>
                        </li>
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager", "Medical Assistant", "Coordinator"].includes(decoded.user_role) && <li className={activeSubMenu === '/faq_dashboard' ? 'active' : ''}>
                                <Link to="/faq_dashboard" onClick={() => handleSubMenuClick('dashboard')}>
                                    <i className="far fa-question al-small"></i><span className="d-inline-block">FAQ</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager", "Medical Assistant", "Coordinator"].includes(decoded.user_role) && <li className={activeSubMenu === '/folder_view' ? 'active' : ''}>
                                <Link to="/folder_view" onClick={() => handleSubMenuClick('dashboard')}>
                                    <i className="fal fa-file-spreadsheet al-small"></i><span className="d-inline-block">Folder View</span>
                                </Link>
                            </li>
                        }
                    </ul>
                    <ul className="list-unstyled" data-link="operations" id="operations">
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager", "Coordinator"].includes(decoded.user_role) && <li className={activeSubMenu === '/imports' ? 'active' : ''}>
                                <Link to="/imports" onClick={() => handleSubMenuClick('operations')}>
                                    <i className="far fa-file-import al-small"></i><span className="d-inline-block">Import</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager", "Coordinator"].includes(decoded.user_role) && <li className={activeSubMenu === '/patient_list' ? 'active' : ''}>
                                <Link to="/patient_list" onClick={() => handleSubMenuClick('operations')}>
                                    <i className="far fa-file-spreadsheet al-small"></i><span className="d-inline-block">Patient List</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager", "Medical Assistant", "Coordinator"].includes(decoded.user_role) && <li className={activeSubMenu === '/assigned_patients' ? 'active' : ''}>
                                <Link to="/assigned_patients" onClick={() => handleSubMenuClick('operations')}>
                                    <i className="far fa-users-medical al-small"></i><span className="d-inline-block">Assigned Patient</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager", "Medical Assistant", "Coordinator"].includes(decoded.user_role) && <li className={activeSubMenu === '/response_patients' ? 'active' : ''}>
                                <Link to="/response_patients" onClick={() => handleSubMenuClick('operations')}>
                                    <i className="far fa-procedures al-small"></i><span className="d-inline-block">Hospital Response</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager", "Medical Assistant", "Coordinator"].includes(decoded.user_role) && <li className={activeSubMenu === '/invitation' ? 'active' : ''}>
                                <Link to="/invitation" onClick={() => handleSubMenuClick('operations')}>
                                    <i className="far fa-envelope al-small"></i><span className="d-inline-block">Invitation</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager", "Medical Assistant", "Coordinator"].includes(decoded.user_role) && <li className={activeSubMenu === '/appointment' ? 'active' : ''}>
                                <Link to="/appointment" onClick={() => handleSubMenuClick('operations')}>
                                    <i className="far fa-calendar-check al-small"></i><span className="d-inline-block">Appointment</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager", "Medical Assistant", "Coordinator"].includes(decoded.user_role) && <li className={activeSubMenu === '/pickdrop' ? 'active' : ''}>
                                <Link to="/pickdrop" onClick={() => handleSubMenuClick('operations')}>
                                    <i className="far fa-rv al-small"></i><span className="d-inline-block">Pick & Drop</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager", "Medical Assistant", "Coordinator"].includes(decoded.user_role) && <li className={activeSubMenu === '/online_consultation' ? 'active' : ''}>
                                <Link to="/online_consultation" onClick={() => handleSubMenuClick('operations')}>
                                    <i className="far fa-user-headset al-small"></i><span className="d-inline-block">Online Consultation
                                    </span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager", "Medical Assistant", "Coordinator"].includes(decoded.user_role) && <li className={activeSubMenu === '/doctors_profile' ? 'active' : ''}>
                                <Link to="/doctors_profile" onClick={() => handleSubMenuClick('operations')}>
                                    <i className="far fa-user-md al-small"></i><span className="d-inline-block">Doctor Profile
                                    </span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager", "Medical Assistant", "Coordinator"].includes(decoded.user_role) && <li className={activeSubMenu === '/add_faq' ? 'active' : ''}>
                                <Link to="/add_faq" onClick={() => handleSubMenuClick('operations')}>
                                    <i className="far fa-comment-alt-edit al-small"></i><span className="d-inline-block">Add FAQ</span>
                                </Link>
                            </li>
                        }
                    </ul>

                    <ul className="list-unstyled" id="invoices-submenu" data-link="invoices-submenu">
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager", "Medical Assistant"].includes(decoded.user_role) && <li className={activeSubMenu === '/invoice_attendant' ? 'active' : ''}>
                                <Link to="/invoice_attendant" onClick={() => handleSubMenuClick('invoices')}>
                                    <i className="far fa-clipboard-user al-small"></i><span className="d-inline-block">Attendant</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/hospital' ? 'active' : ''}>
                                <Link to="/hospital" onClick={() => handleSubMenuClick('invoices')}>
                                    <i className="fal fa-hospital al-small"></i><span className="d-inline-block">Hospital</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/medicine' ? 'active' : ''}>
                                <Link to="/medicine" onClick={() => handleSubMenuClick('invoices')}>
                                    <i className="fal fa-capsules al-small"></i><span className="d-inline-block">Medicine</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/tourism' ? 'active' : ''}>
                                <Link to="/tourism" onClick={() => handleSubMenuClick('invoices')}>
                                    <i className="far fa-car-building al-small"></i><span className="d-inline-block">Tourism</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/hotel' ? 'active' : ''}>
                                <Link to="/hotel" onClick={() => handleSubMenuClick('invoices')}>
                                    <i className="far fa-hotel al-small"></i><span className="d-inline-block">Hotel</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/transport' ? 'active' : ''}>
                                <Link to="/transport" onClick={() => handleSubMenuClick('invoices')}>
                                    <i className="far fa-taxi al-small"></i><span className="d-inline-block">Transport</span>
                                </Link>
                            </li>
                        }
                    </ul>

                    <ul className="list-unstyled" data-link="configurations" id="configurations">
                        {
                            decoded && ["Super Admin"].includes(decoded.user_role) && <li className={activeSubMenu === '/mail_template' ? 'active' : ''}>
                                <Link to="/mail_template" onClick={() => handleSubMenuClick('configuration')}><i className="fal fa-envelope al-small"></i>
                                    <span className="d-inline-block">Mail Template</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin"].includes(decoded.user_role) && <li className={activeSubMenu === '/sms_template' ? 'active' : ''}>
                                <Link to="/sms_template" onClick={() => handleSubMenuClick('configuration')}><i className="fal fa-comment-dots al-small"></i>
                                    <span className="d-inline-block">SMS Template</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin"].includes(decoded.user_role) && <li className={activeSubMenu === '/hospitals' ? 'active' : ''}>
                                <Link to="/hospitals" onClick={() => handleSubMenuClick('configuration')}><i className="fal fa-hospital al-small"></i>
                                    <span className="d-inline-block">Hospital</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin"].includes(decoded.user_role) && <li className={activeSubMenu === '/company' ? 'active' : ''}>
                                <Link to="/company" onClick={() => handleSubMenuClick('configuration')}><i className="fal fa-hospital al-small"></i>
                                    <span className="d-inline-block">Company Detail</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin"].includes(decoded.user_role) && <li className={activeSubMenu === '/reCaptcha' ? 'active' : ''}>
                                <Link to="/reCaptcha" onClick={() => handleSubMenuClick('configuration')}><i className="fal fa-badge-check al-small"></i>
                                    <span className="d-inline-block">reCaptcha</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin"].includes(decoded.user_role) && <li className={activeSubMenu === '/savePDFToDrive' ? 'active' : ''}>
                                <Link to="/savePDFToDrive" onClick={() => handleSubMenuClick('configuration')}><i className="fab fa-google-drive al-small"></i>
                                    <span className="d-inline-block">Google Drive</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin"].includes(decoded.user_role) && <li className={activeSubMenu === '/doctype' ? 'active' : ''}>
                                <Link to="/doctype" onClick={() => handleSubMenuClick('configuration')}><i className="fal fa-file-spreadsheet al-small"></i>
                                    <span className="d-inline-block">Doctype</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin"].includes(decoded.user_role) && <li className={activeSubMenu === '/logo' ? 'active' : ''}>
                                <Link to="/logo" onClick={() => handleSubMenuClick('configuration')}><i className="fal fa-images al-small"></i>
                                    <span className="d-inline-block">Logo</span>
                                </Link>
                            </li>
                        }
                    </ul>
                    <ul className="list-unstyled" data-link="master-data" id="master-data">
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/country' ? 'active' : ''}>
                                <Link to="/country" onClick={() => handleSubMenuClick('masterdata')}><i className="fal fa-globe-americas al-small"></i>
                                    <span className="d-inline-block">Country</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/states' ? 'active' : ''}>
                                <Link to="/states" onClick={() => handleSubMenuClick('masterdata')}><i className="fal fa-gopuram al-small"></i>
                                    <span className="d-inline-block">State</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/cities' ? 'active' : ''}>
                                <Link to="/cities" onClick={() => handleSubMenuClick('masterdata')}><i className="fal fa-city al-xs"></i>
                                    <span className="d-inline-block">City</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/department' ? 'active' : ''}>
                                <Link to="/department" onClick={() => handleSubMenuClick('masterdata')}><i className="fal fa-hospital-symbol al-small"></i>
                                    <span className="d-inline-block">Department</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/release' ? 'active' : ''}>
                                <Link to="/release" onClick={() => handleSubMenuClick('masterdata')}><i className="fab fa-react al-small"></i>
                                    <span className="d-inline-block">Release</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/lengthofstay' ? 'active' : ''}>
                                <Link to="/lengthofstay" onClick={() => handleSubMenuClick('masterdata')}><i className="far fa-calendar-alt al-small"></i>
                                    <span className="d-inline-block">Length Of Stay</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/embassy' ? 'active' : ''}>
                                <Link to="/embassy" onClick={() => handleSubMenuClick('masterdata')}><i className="fal fa-globe-americas al-small"></i>
                                    <span className="d-inline-block">Embassy</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/invoice_status' ? 'active' : ''}>
                                <Link to="/invoice_status" onClick={() => handleSubMenuClick('masterdata')}><i className="fal fa-file-invoice al-small"></i>
                                    <span className="d-inline-block">Invoice Status</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/currency' ? 'active' : ''}>
                                <Link to="/currency" onClick={() => handleSubMenuClick('masterdata')}><i className="far fa-sack-dollar al-small"></i>
                                    <span className="d-inline-block">Currency</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/payment_mode' ? 'active' : ''}>
                                <Link to="/payment_mode" onClick={() => handleSubMenuClick('masterdata')}><i className="far fa-hand-holding-usd al-small"></i>
                                    <span className="d-inline-block">Mode of Payment</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/address_bank' ? 'active' : ''}>
                                <Link to="/address_bank" onClick={() => handleSubMenuClick('masterdata')}><i className="far fa-university al-small"></i>
                                    <span className="d-inline-block">Invoice Add. & Bank</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/invoice_year_range' ? 'active' : ''}>
                                <Link to="/invoice_year_range" onClick={() => handleSubMenuClick('masterdata')}><i className="far fa-calendar-alt al-small"></i>
                                    <span className="d-inline-block">Invoice Year Range</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/relation' ? 'active' : ''}>
                                <Link to="/relation" onClick={() => handleSubMenuClick('masterdata')}><i className="fal fa-tint al-small"></i>
                                    <span className="d-inline-block">Relation</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/referredBy' ? 'active' : ''}>
                                <Link to="/referredBy" onClick={() => handleSubMenuClick('masterdata')}><i className="fal fa-user-tie al-small"></i>
                                    <span className="d-inline-block">Referred By</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/job_title' ? 'active' : ''}>
                                <Link to="/job_title" onClick={() => handleSubMenuClick('masterdata')}><i className="fal fa-user-tie al-small"></i>
                                    <span className="d-inline-block">Job Title</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/role' ? 'active' : ''}>
                                <Link to="/role" onClick={() => handleSubMenuClick('masterdata')}><i className="fal fa-user-shield al-small"></i>
                                    <span className="d-inline-block">Role</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/status' ? 'active' : ''}>
                                <Link to="/status" onClick={() => handleSubMenuClick('masterdata')}><i className="fal fa-badge-check al-small"></i>
                                    <span className="d-inline-block">Status</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/account_status' ? 'active' : ''}>
                                <Link to="/account_status" onClick={() => handleSubMenuClick('masterdata')}><i className="fal fa-user-alt-slash al-small"></i>
                                    <span className="d-inline-block">Account Status</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/access_status' ? 'active' : ''}>
                                <Link to="/access_status" onClick={() => handleSubMenuClick('masterdata')}><i className="fal fa-user-check al-small"></i>
                                    <span className="d-inline-block">Access Status</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/age' ? 'active' : ''}>
                                <Link to="/age" onClick={() => handleSubMenuClick('masterdata')}><i className="fal fa-calendar-alt al-small"></i>
                                    <span className="d-inline-block">Age</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/gender' ? 'active' : ''}>
                                <Link to="/gender" onClick={() => handleSubMenuClick('masterdata')}><i className="fal fa-venus-mars al-small"></i>
                                    <span className="d-inline-block">Gender</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/pick_drop' ? 'active' : ''}>
                                <Link to="/pick_drop" onClick={() => handleSubMenuClick('masterdata')}><i className="fal fa-map-marked-alt al-small"></i>
                                    <span className="d-inline-block">Pick & Drop Point</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/faq_menu' ? 'active' : ''}>
                                <Link to="/faq_menu" onClick={() => handleSubMenuClick('masterdata')}><i className="fal fa-bars al-small"></i>
                                    <span className="d-inline-block">FAQ Categories</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/faq_categories' ? 'active' : ''}>
                                <Link to="/faq_categories" onClick={() => handleSubMenuClick('masterdata')}><i className="fal fa-filter al-small"></i>
                                    <span className="d-inline-block">FAQ Sub-Categories</span>
                                </Link>
                            </li>
                        }
                    </ul>
                    <ul className="list-unstyled" data-link="manage-users" id="manage-users">
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/users' ? 'active' : ''}>
                                <Link to="/users" onClick={() => handleSubMenuClick('manageusers')}><i className="fal fa-users al-small"></i>
                                    <span className="d-inline-block">User</span>
                                </Link>
                            </li>
                        }
                        {
                            decoded && ["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role) && <li className={activeSubMenu === '/manage_roles' ? 'active' : ''}>
                                <Link to="/manage_roles" onClick={() => handleSubMenuClick('manageusers')}><i className="fal fa-user-check al-small"></i>
                                    <span className="d-inline-block">Role</span>
                                </Link>
                            </li>
                        }
                    </ul>
                </div>
            </div>
        </div>
    )
}

export default Sidebar;