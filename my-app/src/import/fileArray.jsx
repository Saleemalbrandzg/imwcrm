import { useNavigate } from "react-router-dom";
import http from "../services/httpService";
import DataTable from "react-data-table-component";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { particularFileDataSliceActions } from "../store/particularFileDataSlice";
import { itemsActions } from '../store/importSlice';
import EditPatientModal from "./editForm";

function FileData({ alert, yearDropdown, monthDropdown, filename, id, particularFile, onEdit, decoded, handleUniqueData, setIsDataUpdated, setSubmissionCount, submissionCount, setLoading1, loading1, setLoading2, loading2 }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [filteredData, setFilteredData] = useState(particularFile);
  const [search, setSearch] = useState("");
  const [unique_id, setUniqueId] = useState("");
  const [ids, setIds] = useState("");
  const [patients, setPatientData] = useState([]);
  const [publishData, setIsPublishDataUpdated] = useState(false);

  const fetchedData = async () => {
    try {
      const response = await http.get("/patient_list");
      const { data } = response;
      setPatientData(data.patientlist);
      setIsPublishDataUpdated(false);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };
  useEffect(() => {
    fetchedData();
  }, [particularFile, publishData]);

  const handlePublish = () => {
    const allMobiles = particularFile.map((item) => item.patient_mobile);
    const allEmails = particularFile.map((item) => item.patient_email);

    const countDuplicates = (arr) => {
      const counts = {};
      arr.forEach((item) => {
        counts[item] = (counts[item] || 0) + 1;
      });
      return counts;
    };

    const mobileCounts = countDuplicates(allMobiles);
    const emailCounts = countDuplicates(allEmails);

    const duplicateMobiles = new Set(
      Object.keys(mobileCounts).filter((key) => mobileCounts[key] > 1)
    );
    const duplicateEmails = new Set(
      Object.keys(emailCounts).filter((key) => emailCounts[key] > 1)
    );

    const uniqueData = particularFile.filter((item) => {
      return !duplicateMobiles.has(item.patient_mobile) && !duplicateEmails.has(item.patient_email);
    });
    handleUniqueData(uniqueData);
    setIsPublishDataUpdated(true);
    setIsDataUpdated(true);
    setLoading1(true);
  };

  const handleEdit = (id, unique_id) => {
    setUniqueId(unique_id);
    setIds(id);
  };

  const deleteData = async (url, obj) => {
    try {
      let response = await http.deleteApi(url, obj);
      if (response.status === 200) {
        dispatch(particularFileDataSliceActions.deleteUser(response.data));
        dispatch(itemsActions.deleteFile(response.data));
        return { success: true, message: response.data.message };
      } else if (response.status === 400) {
        return { success: false, message: response.data.message };
      }
    } catch (ex) {
      if (ex.response && ex.response.status === 400) {
        return { success: false, message: ex.response.data.message };
      }
      throw ex;
    }
  };

  const handleDelete = async (id, unique_id) => {
    try {
      const confirmDelete = await swal({
        title: "Are you sure?",
        text: "Do you want to delete data?",
        icon: "warning",
        buttons: true,
        dangerMode: true,
      });

      if (confirmDelete) {
        const result = await deleteData(`/deletePatient/${unique_id}/${id}`);
        if (result.success) {
          // swal("Success!", result.message, "success");
          setIsDataUpdated(true);
        } else {
          swal("Oops", result.message, "error");
        }
      }
    } catch (error) {
      swal("Error", "An error occurred while deleting the data", "error");
    }
  };

  const customStyles = {
    headRow: {
      style: {
        fontWeight: 'bold',
        backgroundImage: 'linear-gradient(to right, #009687 51%, #104099 100%)',
        color: 'white',
        minHeight: '43px',
        borderBottomWidth: '0px',
      },
    },
    headCells: {
      style: {
        '&:last-child': {
          width: '150px !important',
          maxWidth: '150px !important',
          minWidth: '150px !important',
          textAlign: 'center !important',
          justifyContent: 'center !important',
        },
        '&:nth-child(7)': {
          width: '150px !important',
          maxWidth: '150px !important',
          minWidth: '150px !important',
        },
        borderRight: '1px solid #e0e0e0', // Right border color
        borderLeft: '1px solid #edeeee', // Left border color
      },
    },
    cells: {
      style: {
        '&:last-child': {
          width: '150px !important',
          maxWidth: '150px !important',
          minWidth: '150px !important',
          textAlign: 'center !important',
          justifyContent: 'center !important',
        },
        '&:nth-child(7)': {
          width: '150px !important',
          maxWidth: '150px !important',
          minWidth: '150px !important',
        },
        borderRight: '1px solid #e0e0e0', // Right border color
        borderLeft: '1px solid #edeeee', // Left border color
      },
    },
    // rows: {
    //   style: {
    //     '&:nth-of-type(odd)': {
    //       backgroundColor: '#e8faf5', // Odd row background color
    //     },
    //     '&:nth-of-type(even)': {
    //       backgroundColor: '#006a693d', // Even row background color
    //     },
    //   },
    // },
  };

  // Group data by mobile and email
  const groupByKey = (arr, key) => {
    return arr.reduce((result, item) => {
      (result[item[key]] = result[item[key]] || []).push(item);
      return result;
    }, {});
  };

  const groupedByMobile = groupByKey(particularFile, 'patient_mobile');
  const groupedByEmail = groupByKey(particularFile, 'patient_email');

  // Find the maximum duplicate count
  const maxMobileDuplicateCount = Math.max(...Object.values(groupedByMobile).map(group => group.length));
  const maxEmailDuplicateCount = Math.max(...Object.values(groupedByEmail).map(group => group.length));

  const isMobileMax = maxMobileDuplicateCount > maxEmailDuplicateCount;

  useEffect(() => {
    const mergedData = [];
    const seenKeys = new Set();

    particularFile.forEach(item => {
      if (isMobileMax) {
        if (groupedByMobile[item.patient_mobile]?.length > 1 && !seenKeys.has(item.patient_mobile)) {
          mergedData.push(...groupedByMobile[item.patient_mobile]);
          seenKeys.add(item.patient_mobile);
        } else if (!seenKeys.has(item.patient_mobile)) {
          mergedData.push(item);
        }
      } else {
        if (groupedByEmail[item.patient_email]?.length > 1 && !seenKeys.has(item.patient_email)) {
          mergedData.push(...groupedByEmail[item.patient_email]);
          seenKeys.add(item.patient_email);
        } else if (!seenKeys.has(item.patient_email)) {
          mergedData.push(item);
        }
      }
    });

    const result = mergedData.filter((ele) =>
      (typeof ele.patient_name === 'string' && ele.patient_name.toLowerCase().includes(search.toLowerCase())) ||
      (typeof ele.patient_country === 'string' && ele.patient_country.toLowerCase().includes(search.toLowerCase())) ||
      (typeof ele.patient_mobile === 'string' && ele.patient_mobile.toLowerCase().includes(search.toLowerCase())) ||
      (typeof ele.patient_email === 'string' && ele.patient_email.toLowerCase().includes(search.toLowerCase()))
    );

    setFilteredData(result);
  }, [search, particularFile, isMobileMax]);

  const conditionalRowStyles = [
    {
      when: (row) => groupedByMobile[row.patient_mobile]?.length > 1,
      style: {
        backgroundColor: 'rgba(255, 0, 0, 0.2)', // light red background for mobile duplicates
      },
    },
    {
      when: (row) => groupedByEmail[row.patient_email]?.length > 1,
      style: {
        backgroundColor: 'rgba(255, 0, 0, 0.2)', // light red background for email duplicates
      },
    },
    {
      when: (row) => groupedByMobile[row.patient_mobile]?.length <= 1 && groupedByEmail[row.patient_email]?.length <= 1,
      style: {
        backgroundColor: '#e8faf5', // background color for non-duplicates
      },
    },
    {
      when: (row) => patients.some(patient =>
        (patient.patient_mobile === row.patient_mobile || patient.patient_email === row.patient_email) &&
        patient.patient_department === row.patient_department &&
        patient.relation === row.relation
      ),
      style: {
        backgroundColor: '#edbb99', // background color for matching rows #edbb99
      },
    },
  ];

  const columns = [
    {
      name: "Patient Name",
      selector: (row) => row.patient_name,
      sortable: true,
    },
    {
      name: "Country",
      selector: (row) => row.patient_country,
      sortable: true,
    },
    {
      name: "Mobile",
      selector: (row) => row.patient_mobile,
      sortable: true,
    },
    {
      name: "Email",
      selector: (row) => row.patient_email,
      sortable: true,
    },
    {
      name: "Department",
      selector: (row) => row.patient_department,
      sortable: true,
    },
    {
      name: "Relation",
      selector: (row) => row.relation,
      sortable: true,
    },
    {
      name: "Published",
      selector: (row) => {
        // Check if either mobile or email exists in the patients array with matching department and relation
        const isPublished = patients.some(patient =>
          (patient.patient_mobile === row.patient_mobile || patient.patient_email === row.patient_email) &&
          patient.patient_department === row.patient_department &&
          patient.relation === row.relation
        );
        return isPublished ? 'Yes' : 'No';
      },
      sortable: true,
    },
    {
      name: "Action",
      cell: (row) => (
        <>
          <a
            className="btn btn-edit btn-xs mr-1"
            data-toggle="modal"
            data-target="#editPatient"
            onClick={() => handleEdit(id, row.unique_id)}
          >
            <i className="fa fa-pencil"></i>
          </a>
          {decoded && decoded.user_role === "Super Admin" && (
            <a
              className="btn btn-delete btn-xs"
              data-toggle="modal"
              data-target="#deleteData1"
              onClick={() => handleDelete(id, row.unique_id)}
            >
              <i className="fad fa-trash"></i>
            </a>
          )}
        </>
      ),
    },
  ];

  return (
    <>
      {filteredData.length > 0 ? <>
        {/* <h5 className="card-title">{filename}</h5>
        <hr /> */}
        <DataTable
          columns={columns}
          data={filteredData}
          pagination
          fixedHeader
          fixedHeaderScrollHeight="450px"
          selectableRowsHighlight
          highlightOnHover
          subHeader
          subHeaderComponent={
            <div className="d-flex justify-content-between align-items-center w-100">
              <div className="text-secondary" style={{ fontSize: '1.1rem' }}>{filename}</div>
              <input
                type="text"
                className="form-control w-25"
                placeholder="Search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          }
          conditionalRowStyles={conditionalRowStyles}
          customStyles={customStyles}
        />
        {alert.visible && (
          <div className={`alert alert-${alert.type === "success" ? "success" : "danger"} alert-dismissible fade show mt-2`} role="alert">
            <strong className="mr-1">
              {alert.type === "success" ? (
                <>
                  <i className="fas fa-check-circle"></i> Success!
                </>
              ) : (
                <>
                  <i class="fas fa-exclamation-circle"></i> Error!
                </>
              )}
            </strong> {alert.message}
            <button type="button" className="close" data-dismiss="alert" aria-label="Close" onClick={() => setAlert({ ...alert, visible: false })}>
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
        )}
        <div className="form-row">
          <div className="form-group col-12 mt-3">
            <button onClick={handlePublish} className="mx-1 float-right btn btn-primary btn-multiple-state">
              {loading1 ? <span className="spinner-border spinner-border-sm"></span> : 'Publish'}
            </button>
          </div>
        </div>

        {/* Checkbox section for color explanation */}
        <div style={{ marginTop: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <div style={{
              width: '15px',
              height: '15px',
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 0, 0, 0.2)',
              border: '2px solid darkred',
              marginRight: '10px'
            }}></div>
            <span style={{ color: '#333' }}>Red: Indicates duplicates based on mobile or email.</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <div style={{
              width: '15px',
              height: '15px',
              borderRadius: '50%',
              backgroundColor: '#e8faf5',
              border: '2px solid darkcyan',
              marginRight: '10px'
            }}></div>
            <span style={{ color: '#333' }}>Light Green: Unique entries without any duplicates.</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{
              width: '15px',
              height: '15px',
              borderRadius: '50%',
              backgroundColor: '#edbb99',
              border: '2px solid darkorange',
              marginRight: '10px'
            }}></div>
            <span style={{ color: '#333' }}>Beige: Data matching with existing published entries.</span>
          </div>
        </div>

        <EditPatientModal yearDropdown={yearDropdown} monthDropdown={monthDropdown} unique_id={unique_id} id={ids} onEdit={onEdit} decoded={decoded} setSubmissionCount={setSubmissionCount} submissionCount={submissionCount} setLoading2={setLoading2} loading2={loading2} />
      </> : 'Please Click View Button from the Imported Data Tab'}
    </>
  );
}

export default FileData;
