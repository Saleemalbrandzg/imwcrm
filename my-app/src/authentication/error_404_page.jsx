import React from "react";

const NotFoundPage = () => {
  return (
    <div className="background show-spinner no-footer">
      <div className="fixed-background"></div>
      <main>
        <div className="container">
          <div className="row h-100">
            <div className="col-12 col-md-10 mx-auto my-auto">
              <div
                className="card auth-card"
                style={{
                  background: "rgb(255 255 255 / 40%)",
                  boxShadow:
                    "2px 3px 10px rgb(0 0 0 / 40%), 2px 3px 10px rgb(0 0 0 / 40%)",
                  backdropFilter: "blur(4px)",
                }}
              >
                <div className="position-relative image-side">
                  <div className="w-100" style={{ height: "100px" }}></div>
                </div>
                <div className="form-side">
                  <div style={styles.container}>
                    <style>
                      {`
          ::selection {
            color: #fff !important;
            background-color: #00af8947 !important;
          }
        `}
                    </style>
                    <h1 style={styles.heading} className="font-weight-bold">
                      404
                    </h1>
                    <p style={styles.paragraph}>
                      Please get in touch with IMW CRM Admin for technical
                      support.
                    </p>
                    <a href="https://www.imwcrm.in" style={styles.button}>
                      GO BACK HOME
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <style>
        {`
                    .card {
                        background: rgb(255 255 255 / 40%);
                        box-shadow: 2px 3px 10px rgb(0 0 0 / 40%), 2px 3px 10px rgb(0 0 0 / 40%);
                        backdrop-filter: blur(4px);
                    }
                    .form-control {
                        background: #ffffff47 !important;
                    }
                    .has-float-label label::after,
                    .has-float-label > span::after {
                        background: #eaeced !important;
                    }
                    .has-float-label > span::after {
                        height: 20px!important;
                        top: -3px!important;
                    }
                    .has-float-label > span:last-of-type {
                        font-size: 1.13em;
                    }
                    label {
                        margin-bottom: 0.3rem;
                        margin-left: 0px !important;
                    }
                         .recaptcha-container {
                        max-width: 100%;
                        display: flex;
                    }
                    @media (max-width: 768px) {
                        .recaptcha-container {
                            transform: scale(0.85); /* Adjust scaling as needed */
                            transform-origin: 0 0;
                        }
                    }
                    @media (max-width: 576px) {
                        .recaptcha-container {
                            transform: scale(0.75); /* Further scaling for smaller devices */
                            transform-origin: 0 0;
                        }
                    }
                `}
      </style>
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    // height: '100vh',
    textAlign: "center",
    // backgroundColor: '#f8f8f8'
  },
  heading: {
    fontSize: "clamp(3rem, 7vw, 8rem)", // Increased size
    textDecoration: "initial",
    color: "#000", // Removed gradient color
    opacity: "0.4",
  },
  paragraph: {
    textDecoration: "initial",
    color: "#000", // Removed gradient color
    fontSize: "clamp(12px, 2vw, 22px)",
    marginBottom: "0px",
    marginTop: "0px",
    lineHeight: "43px",
  },
  button: {
    display: "inline-block",
    padding: "10px 20px",
    fontSize: "16px",
    fontWeight: "bold",
    color: "#fff",
    background: "linear-gradient(to right, #104099 51%, #00af89 100%)",
    textDecoration: "none",
    borderRadius: "5px",
    transition: "background-color 0.3s, transform 0.3s",
    marginTop: "20px",
    cursor: "pointer",
  },
  buttonHover: {
    backgroundColor: "#0056b3",
    transform: "scale(1.05)",
  },
};

// Global styles for full-screen and no scroll bars
const globalStyles = `
  html, body {
    height: 100%;
    margin: 0;
    padding: 0;
    overflow: hidden;
  }
`;

const GlobalStyle = () => <style>{globalStyles}</style>;

const App = () => (
  <>
    <GlobalStyle />
    <NotFoundPage />
  </>
);

export default App;
