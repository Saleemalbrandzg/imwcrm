// export default Footbar;
import React from "react";

function Footbar({ release }) {
    // Function to format the date as "19-Mar-2025"
    const formatDate = (dateString) => {
        if (!dateString) return ""; // Return empty string if date is missing
        const date = new Date(dateString);
        return date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        }).replace(/\s/g, "-");
    };

    // Last release ka data lena hai
    const lastRelease = release?.length > 0 ? release[release.length - 1] : null;

    return (
        <footer className="page-footer">
            <div className="footer-content">
                <div className="container-fluid">
                    <div className="row">
                        <div className="col-md-6 col-xs-12 text-md-left text-xs-center text-center">
                            <p className="mb-0 text-muted copyrights">
                                &copy; All Rights Reserved &reg; |
                                {lastRelease
                                    ? ` IMWCRM V-${lastRelease.version}, ${formatDate(lastRelease.dateOfRelease)}`
                                    : ""}
                            </p>
                        </div>
                        <div className="col-md-6 col-xs-12 text-md-right text-xs-center text-center">
                            <p className="mb-0 text-muted copyrights">
                                Powered By <a href="https://www.albrandz.com/">Albrandz Technology Pvt. Ltd.</a>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}

export default Footbar;
