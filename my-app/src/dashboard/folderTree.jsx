import React, { useState } from "react";
import pdfIcon from "../assets/pdfImg/pdfIcon.png";
import imgIcon from "../assets/pdfImg/imgIcon.png";

// Helper function to check file type
const getFileIcon = (fileName) => {
  const fileExtension = fileName.split(".").pop().toLowerCase();
  if (fileExtension === "pdf") {
    return pdfIcon;
  } else if (["jpg", "jpeg", "png", "gif", "bmp"].includes(fileExtension)) {
    return imgIcon;
  } else {
    return null;
  }
};

const FolderNode = ({ node, folderPath }) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleFolder = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div style={{ marginLeft: "20px" }}>
      {node.isFolder ? (
        <div>
          <span
            onClick={toggleFolder}
            style={{ cursor: "pointer", fontWeight: "bold" }}
          >
            <span style={{ fontSize: "24px" }}>{isOpen ? "📂" : "📁"}</span>
            {node.name}
          </span>
          {isOpen && (
            <div>
              {node.children && node.children.length > 0 ? (
                node.children.map((child, childIndex) => (
                  <FolderNode
                    key={childIndex}
                    node={child}
                    folderPath={`${folderPath}/${node.name}`}
                  />
                ))
              ) : (
                <p>No files</p>
              )}
            </div>
          )}
        </div>
      ) : (
        <div>
          <a
            href="javascript:void(0)"
            rel="noopener noreferrer"
            style={{ display: "flex", alignItems: "center" }}
            className="mb-2"
            onClick={() => {
              const driveLink = `https://drive.google.com/file/d/${node.id}/view`;
              window.open(driveLink, "_blank");
            }}
          >
            {getFileIcon(node.name) && (
              <img
                src={getFileIcon(node.name)}
                alt="file-icon"
                style={{ width: "24px", marginRight: "8px" }}
              />
            )}
            {node.name}
          </a>
        </div>
      )}
    </div>
  );
};

// Main FolderTree Component
const FolderTree = ({ nodes }) => {
  // Root folder path
  const baseFolderPath = `https://www.imwcrm.in/patient_hospital_files`;

  return (
    <div>
      <h3>Folder Structure</h3>
      {nodes && nodes.length > 0 ? (
        nodes.map((folder, index) => (
          <FolderNode
            key={index}
            node={folder}
            folderPath={baseFolderPath} // Starting from the base folder path
          />
        ))
      ) : (
        <p>No data found</p>
      )}
    </div>
  );
};

export default FolderTree;
