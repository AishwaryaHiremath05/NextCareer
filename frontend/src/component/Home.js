import { useState, useEffect, useContext } from "react";
import {
  Button,
  Chip,
  Grid,
  IconButton,
  InputAdornment,
  makeStyles,
  Paper,
  TextField,
  Typography,
  Modal,
  Slider,
  FormControlLabel,
  FormGroup,
  MenuItem,
  Checkbox,
} from "@material-ui/core";
import Rating from "@material-ui/lab/Rating";
import Pagination from "@material-ui/lab/Pagination";
import axios from "axios";
import SearchIcon from "@material-ui/icons/Search";
import FilterListIcon from "@material-ui/icons/FilterList";
import ArrowUpwardIcon from "@material-ui/icons/ArrowUpward";
import ArrowDownwardIcon from "@material-ui/icons/ArrowDownward";
import SendIcon from "@material-ui/icons/Send";

import { SetPopupContext } from "../App";

import apiList from "../lib/apiList";
import { userType } from "../lib/isAuth";

const useStyles = makeStyles((theme) => ({
  body: {
    height: "inherit",
  },
  button: {
    minWidth: "112px",
    height: "40px",
    marginLeft: "auto",
  },
  jobTileOuter: {
    padding: "24px",
    margin: "10px 0",
    boxSizing: "border-box",
    width: "100%",
    border: "1px solid #e4e7ec",
  },
  searchBox: {
    width: "min(600px, 80vw)",
  },
  recommendedSection: {
    width: "100%",
    maxWidth: "960px",
  },
  popupDialog: {
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
}));

const JobTile = (props) => {
  const classes = useStyles();
  const { job, matchScore = 0, applied = false, onApplied } = props;
  const setPopup = useContext(SetPopupContext);

  const [open, setOpen] = useState(false);
  const [sop, setSop] = useState("");
  const [email, setEmail] = useState(localStorage.getItem("email") || "");
  const [resumeFile, setResumeFile] = useState(null);
  const [savedResume, setSavedResume] = useState("");
  const [resumeUploading, setResumeUploading] = useState(false);
  const [formError, setFormError] = useState("");

  const handleClose = () => {
    setOpen(false);
    setSop("");
    setResumeFile(null);
    setFormError("");
  };

  const handleOpen = () => {
    setFormError("");
    setOpen(true);

    if (userType() === "applicant") {
      axios
        .get(apiList.user, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        })
        .then((response) => setSavedResume(response.data.resume || ""))
        .catch(() => setSavedResume(""));
    }
  };

  const handleApply = async () => {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      setFormError("Enter a valid email address.");
      return;
    }

    if (!resumeFile && !savedResume) {
      setFormError("Upload a PDF resume or add one to your profile.");
      return;
    }

    if (sop.trim() === "") {
      setFormError("Write a short statement of purpose.");
      return;
    }

    let resumeUrl = savedResume;

    try {
      if (resumeFile) {
        if (!resumeFile.name.toLowerCase().endsWith(".pdf")) {
          setFormError("Resume must be a PDF file.");
          return;
        }

        setResumeUploading(true);
        const formData = new FormData();
        formData.append("file", resumeFile);
        const uploadResponse = await axios.post(apiList.uploadResume, formData, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "multipart/form-data",
          },
        });
        resumeUrl = uploadResponse.data.url;
      }

      await axios
      .post(
        `${apiList.jobs}/${job._id}/applications`,
        {
          sop: sop.trim(),
          email: email.trim(),
          resume: resumeUrl,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      )
      .then((response) => {
        setPopup({
          open: true,
          severity: "success",
          message: response.data.message,
        });
        if (onApplied) onApplied(job._id);
        handleClose();
      })
      .catch((err) => {
        console.log(err.response);
        setPopup({
          open: true,
          severity: "error",
          message: err.response?.data?.message || "Unable to submit application",
        });
        handleClose();
      })
      .finally(() => setResumeUploading(false));
    } catch (err) {
      setResumeUploading(false);
      setFormError(err.response?.data?.message || "Unable to submit application.");
    }
  };

  const deadline = new Date(job.deadline).toLocaleDateString();

  return (
    <Paper className={classes.jobTileOuter} elevation={2}>
      <Grid container spacing={2}>
        <Grid container item xs={12} md={9} spacing={1} direction="column">
          <Grid item container justify="space-between" alignItems="center">
            <Typography variant="h5">{job.title}</Typography>
            {matchScore > 0 && userType() === "applicant" && (
              <Chip
                size="small"
                color="primary"
                variant="outlined"
                label={`${matchScore}% skill match`}
              />
            )}
          </Grid>
          <Grid item>
            <Rating value={job.rating !== -1 ? job.rating : null} readOnly />
          </Grid>
          <Grid item>Role : {job.jobType}</Grid>
          <Grid item>Salary : &#8377; {job.salary} per month</Grid>
          <Grid item>
            Duration :{" "}
            {job.duration !== 0 ? `${job.duration} month` : `Flexible`}
          </Grid>
          <Grid item>Posted By : {job.recruiter.name}</Grid>
          <Grid item>Application Deadline : {deadline}</Grid>

          <Grid item>
            {job.skillsets.map((skill) => (
              <Chip key={skill} label={skill} size="small" style={{ marginRight: "4px", marginBottom: "4px" }} />
            ))}
          </Grid>
        </Grid>
        <Grid item xs={12} md={3} container justify="flex-end" alignItems="flex-start">
          {applied ? (
            <Chip label="Applied" size="small" color="primary" />
          ) : (
            <Button
              variant="contained"
              color="primary"
              size="small"
              startIcon={<SendIcon />}
              className={classes.button}
              onClick={handleOpen}
              disabled={userType() === "recruiter"}
            >
              Apply
            </Button>
          )}
        </Grid>
      </Grid>
      <Modal open={open} onClose={handleClose} className={classes.popupDialog}>
        <Paper
          style={{
            padding: "32px",
            outline: "none",
            width: "min(620px, calc(100vw - 32px))",
            maxHeight: "calc(100vh - 64px)",
            overflowY: "auto",
            boxSizing: "border-box",
          }}
        >
          <Typography variant="h5" style={{ marginBottom: "20px" }}>
            Apply for {job.title}
          </Typography>

          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                label="Email address"
                type="email"
                fullWidth
                required
                variant="outlined"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle2" style={{ marginBottom: "8px" }}>
                Resume (PDF)
              </Typography>
              <input
                accept="application/pdf,.pdf"
                type="file"
                onChange={(event) => {
                  setResumeFile(event.target.files[0] || null);
                  setFormError("");
                }}
                style={{ width: "100%" }}
              />
              {savedResume && !resumeFile && (
                <Typography variant="caption" color="textSecondary">
                  Saved profile resume will be used.
                </Typography>
              )}
              {resumeFile && (
                <Typography variant="caption" color="textSecondary">
                  Selected: {resumeFile.name}
                </Typography>
              )}
            </Grid>

            <Grid item xs={12}>
              <TextField
                label="Statement of purpose"
                placeholder="Tell the recruiter why you are a strong fit..."
                multiline
                minRows={6}
                maxRows={10}
                fullWidth
                required
                variant="outlined"
                value={sop}
                helperText={`${sop.trim() ? sop.trim().split(/\s+/).length : 0}/250 words`}
                onChange={(event) => {
                  const wordCount = event.target.value.trim()
                    ? event.target.value.trim().split(/\s+/).length
                    : 0;
                  if (wordCount <= 250) setSop(event.target.value);
                }}
              />
            </Grid>

            {formError && (
              <Grid item xs={12}>
                <Typography color="error" variant="body2">
                  {formError}
                </Typography>
              </Grid>
            )}

            <Grid item container xs={12} justify="flex-end" spacing={1}>
              <Grid item>
                <Button variant="outlined" onClick={handleClose}>
                  Cancel
                </Button>
              </Grid>
              <Grid item>
                <Button
                  variant="contained"
                  color="primary"
                  disabled={resumeUploading}
                  onClick={handleApply}
                >
                  {resumeUploading ? "Uploading..." : "Submit application"}
                </Button>
              </Grid>
            </Grid>
          </Grid>
        </Paper>
      </Modal>
    </Paper>
  );
};

const FilterPopup = (props) => {
  const classes = useStyles();
  const { open, handleClose, searchOptions, setSearchOptions, getData } = props;
  return (
    <Modal open={open} onClose={handleClose} className={classes.popupDialog}>
      <Paper
        style={{
          padding: "50px",
          outline: "none",
          minWidth: "50%",
        }}
      >
        <Grid container direction="column" alignItems="center" spacing={3}>
          <Grid container item alignItems="center">
            <Grid item xs={3}>
              Job Type
            </Grid>
            <Grid
              container
              item
              xs={9}
              justify="space-around"
              // alignItems="center"
            >
              <Grid item>
                <FormControlLabel
                  control={
                    <Checkbox
                      name="fullTime"
                      checked={searchOptions.jobType.fullTime}
                      onChange={(event) => {
                        setSearchOptions({
                          ...searchOptions,
                          jobType: {
                            ...searchOptions.jobType,
                            [event.target.name]: event.target.checked,
                          },
                        });
                      }}
                    />
                  }
                  label="Full Time"
                />
              </Grid>
              <Grid item>
                <FormControlLabel
                  control={
                    <Checkbox
                      name="partTime"
                      checked={searchOptions.jobType.partTime}
                      onChange={(event) => {
                        setSearchOptions({
                          ...searchOptions,
                          jobType: {
                            ...searchOptions.jobType,
                            [event.target.name]: event.target.checked,
                          },
                        });
                      }}
                    />
                  }
                  label="Part Time"
                />
              </Grid>
              <Grid item>
                <FormControlLabel
                  control={
                    <Checkbox
                      name="wfh"
                      checked={searchOptions.jobType.wfh}
                      onChange={(event) => {
                        setSearchOptions({
                          ...searchOptions,
                          jobType: {
                            ...searchOptions.jobType,
                            [event.target.name]: event.target.checked,
                          },
                        });
                      }}
                    />
                  }
                  label="Work From Home"
                />
              </Grid>
            </Grid>
          </Grid>
          <Grid container item alignItems="center">
            <Grid item xs={3}>
              Salary
            </Grid>
            <Grid item xs={9}>
              <Slider
                valueLabelDisplay="auto"
                valueLabelFormat={(value) => {
                  return value * (100000 / 100);
                }}
                marks={[
                  { value: 0, label: "0" },
                  { value: 100, label: "100000" },
                ]}
                value={searchOptions.salary}
                onChange={(event, value) =>
                  setSearchOptions({
                    ...searchOptions,
                    salary: value,
                  })
                }
              />
            </Grid>
          </Grid>
          <Grid container item alignItems="center">
            <Grid item xs={3}>
              Duration
            </Grid>
            <Grid item xs={9}>
              <TextField
                select
                label="Duration"
                variant="outlined"
                fullWidth
                value={searchOptions.duration}
                onChange={(event) =>
                  setSearchOptions({
                    ...searchOptions,
                    duration: event.target.value,
                  })
                }
              >
                <MenuItem value="0">All</MenuItem>
                <MenuItem value="1">1</MenuItem>
                <MenuItem value="2">2</MenuItem>
                <MenuItem value="3">3</MenuItem>
                <MenuItem value="4">4</MenuItem>
                <MenuItem value="5">5</MenuItem>
                <MenuItem value="6">6</MenuItem>
                <MenuItem value="7">7</MenuItem>
              </TextField>
            </Grid>
          </Grid>
          <Grid container item alignItems="center">
            <Grid item xs={3}>
              Sort
            </Grid>
            <Grid item container direction="row" xs={9}>
              <Grid
                item
                container
                xs={4}
                justify="space-around"
                alignItems="center"
                style={{ border: "1px solid #D1D1D1", borderRadius: "5px" }}
              >
                <Grid item>
                  <Checkbox
                    name="salary"
                    checked={searchOptions.sort.salary.status}
                    onChange={(event) =>
                      setSearchOptions({
                        ...searchOptions,
                        sort: {
                          ...searchOptions.sort,
                          salary: {
                            ...searchOptions.sort.salary,
                            status: event.target.checked,
                          },
                        },
                      })
                    }
                    id="salary"
                  />
                </Grid>
                <Grid item>
                  <label for="salary">
                    <Typography>Salary</Typography>
                  </label>
                </Grid>
                <Grid item>
                  <IconButton
                    disabled={!searchOptions.sort.salary.status}
                    onClick={() => {
                      setSearchOptions({
                        ...searchOptions,
                        sort: {
                          ...searchOptions.sort,
                          salary: {
                            ...searchOptions.sort.salary,
                            desc: !searchOptions.sort.salary.desc,
                          },
                        },
                      });
                    }}
                  >
                    {searchOptions.sort.salary.desc ? (
                      <ArrowDownwardIcon />
                    ) : (
                      <ArrowUpwardIcon />
                    )}
                  </IconButton>
                </Grid>
              </Grid>
              <Grid
                item
                container
                xs={4}
                justify="space-around"
                alignItems="center"
                style={{ border: "1px solid #D1D1D1", borderRadius: "5px" }}
              >
                <Grid item>
                  <Checkbox
                    name="duration"
                    checked={searchOptions.sort.duration.status}
                    onChange={(event) =>
                      setSearchOptions({
                        ...searchOptions,
                        sort: {
                          ...searchOptions.sort,
                          duration: {
                            ...searchOptions.sort.duration,
                            status: event.target.checked,
                          },
                        },
                      })
                    }
                    id="duration"
                  />
                </Grid>
                <Grid item>
                  <label for="duration">
                    <Typography>Duration</Typography>
                  </label>
                </Grid>
                <Grid item>
                  <IconButton
                    disabled={!searchOptions.sort.duration.status}
                    onClick={() => {
                      setSearchOptions({
                        ...searchOptions,
                        sort: {
                          ...searchOptions.sort,
                          duration: {
                            ...searchOptions.sort.duration,
                            desc: !searchOptions.sort.duration.desc,
                          },
                        },
                      });
                    }}
                  >
                    {searchOptions.sort.duration.desc ? (
                      <ArrowDownwardIcon />
                    ) : (
                      <ArrowUpwardIcon />
                    )}
                  </IconButton>
                </Grid>
              </Grid>
              <Grid
                item
                container
                xs={4}
                justify="space-around"
                alignItems="center"
                style={{ border: "1px solid #D1D1D1", borderRadius: "5px" }}
              >
                <Grid item>
                  <Checkbox
                    name="rating"
                    checked={searchOptions.sort.rating.status}
                    onChange={(event) =>
                      setSearchOptions({
                        ...searchOptions,
                        sort: {
                          ...searchOptions.sort,
                          rating: {
                            ...searchOptions.sort.rating,
                            status: event.target.checked,
                          },
                        },
                      })
                    }
                    id="rating"
                  />
                </Grid>
                <Grid item>
                  <label for="rating">
                    <Typography>Rating</Typography>
                  </label>
                </Grid>
                <Grid item>
                  <IconButton
                    disabled={!searchOptions.sort.rating.status}
                    onClick={() => {
                      setSearchOptions({
                        ...searchOptions,
                        sort: {
                          ...searchOptions.sort,
                          rating: {
                            ...searchOptions.sort.rating,
                            desc: !searchOptions.sort.rating.desc,
                          },
                        },
                      });
                    }}
                  >
                    {searchOptions.sort.rating.desc ? (
                      <ArrowDownwardIcon />
                    ) : (
                      <ArrowUpwardIcon />
                    )}
                  </IconButton>
                </Grid>
              </Grid>
            </Grid>
          </Grid>

          <Grid item>
            <Button
              variant="contained"
              color="primary"
              style={{ padding: "10px 50px" }}
              onClick={() => getData()}
            >
              Apply
            </Button>
          </Grid>
        </Grid>
      </Paper>
    </Modal>
  );
};

const Home = (props) => {
  const classes = useStyles();
  const [jobs, setJobs] = useState([]);
  const [profileSkills, setProfileSkills] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState([]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [searchOptions, setSearchOptions] = useState({
    query: "",
    jobType: {
      fullTime: false,
      partTime: false,
      wfh: false,
    },
    salary: [0, 100],
    duration: "0",
    sort: {
      salary: {
        status: false,
        desc: false,
      },
      duration: {
        status: false,
        desc: false,
      },
      rating: {
        status: false,
        desc: false,
      },
    },
  });

  const setPopup = useContext(SetPopupContext);
  useEffect(() => {
    getData();

    if (userType() === "applicant") {
      const headers = {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      };

      axios
        .get(apiList.user, { headers })
        .then((response) => setProfileSkills(response.data.skills || []))
        .catch(() => setProfileSkills([]));

      axios
        .get(apiList.applications, { headers })
        .then((response) => {
          setAppliedJobIds(
            response.data
              .filter((application) => application.job && application.status !== "cancelled")
              .map((application) => application.job._id)
          );
        })
        .catch(() => setAppliedJobIds([]));
    }
  }, []);

  const getData = () => {
    let searchParams = [];
    if (searchOptions.query !== "") {
      searchParams = [...searchParams, `q=${searchOptions.query}`];
    }
    if (searchOptions.jobType.fullTime) {
      searchParams = [...searchParams, `jobType=Full%20Time`];
    }
    if (searchOptions.jobType.partTime) {
      searchParams = [...searchParams, `jobType=Part%20Time`];
    }
    if (searchOptions.jobType.wfh) {
      searchParams = [...searchParams, `jobType=Work%20From%20Home`];
    }
    if (searchOptions.salary[0] != 0) {
      searchParams = [
        ...searchParams,
        `salaryMin=${searchOptions.salary[0] * 1000}`,
      ];
    }
    if (searchOptions.salary[1] != 100) {
      searchParams = [
        ...searchParams,
        `salaryMax=${searchOptions.salary[1] * 1000}`,
      ];
    }
    if (searchOptions.duration != "0") {
      searchParams = [...searchParams, `duration=${searchOptions.duration}`];
    }

    let asc = [],
      desc = [];

    Object.keys(searchOptions.sort).forEach((obj) => {
      const item = searchOptions.sort[obj];
      if (item.status) {
        if (item.desc) {
          desc = [...desc, `desc=${obj}`];
        } else {
          asc = [...asc, `asc=${obj}`];
        }
      }
    });
    searchParams = [...searchParams, ...asc, ...desc];
    const queryString = searchParams.join("&");
    console.log(queryString);
    let address = apiList.jobs;
    if (queryString !== "") {
      address = `${address}?${queryString}`;
    }

    axios
      .get(address, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })
      .then((response) => {
        console.log(response.data);
        setJobs(
          response.data.filter((obj) => {
            const today = new Date();
            const deadline = new Date(obj.deadline);
            return deadline > today;
          })
        );
      })
      .catch((err) => {
        console.log(err.response.data);
        setPopup({
          open: true,
          severity: "error",
          message: "Error",
        });
      });
  };

  const getMatchScore = (job) => {
    if (profileSkills.length === 0 || !job.skillsets) return 0;

    const normalizedProfileSkills = profileSkills.map((skill) => skill.toLowerCase());
    const matches = job.skillsets.filter((skill) =>
      normalizedProfileSkills.includes(skill.toLowerCase())
    ).length;

    return Math.round((matches / job.skillsets.length) * 100);
  };

  const scoredJobs = jobs.map((job) => ({
    job,
    matchScore: getMatchScore(job),
  }));

  const recommendedJobs = userType() === "applicant"
    ? scoredJobs
        .filter(({ job, matchScore }) => matchScore > 0 && !appliedJobIds.includes(job._id))
        .sort((a, b) => b.matchScore - a.matchScore)
        .slice(0, 3)
    : [];

  return (
    <>
      <Grid
        container
        item
        direction="column"
        alignItems="center"
        style={{ padding: "30px", minHeight: "93vh" }}
      >
        <Grid
          item
          container
          direction="column"
          justify="center"
          alignItems="center"
        >
          <Grid item xs>
            <Typography variant="h3">Jobs</Typography>
          </Grid>
          <Grid item xs>
            <TextField
              label="Search Jobs"
              value={searchOptions.query}
              onChange={(event) =>
                setSearchOptions({
                  ...searchOptions,
                  query: event.target.value,
                })
              }
              onKeyPress={(ev) => {
                if (ev.key === "Enter") {
                  getData();
                }
              }}
              InputProps={{
                endAdornment: (
                  <InputAdornment>
                    <IconButton onClick={() => getData()}>
                      <SearchIcon />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              className={classes.searchBox}
              variant="outlined"
            />
          </Grid>
          <Grid item>
            <IconButton onClick={() => setFilterOpen(true)}>
              <FilterListIcon />
            </IconButton>
          </Grid>
        </Grid>

        {recommendedJobs.length > 0 && (
          <Grid item container direction="column" className={classes.recommendedSection}>
            <Grid item>
              <Typography variant="h5" style={{ marginTop: "12px" }}>Recommended for you</Typography>
            </Grid>
            {recommendedJobs.map(({ job, matchScore }) => (
              <JobTile
                key={`recommended-${job._id}`}
                job={job}
                matchScore={matchScore}
                applied={appliedJobIds.includes(job._id)}
                onApplied={(jobId) =>
                  setAppliedJobIds((current) =>
                    current.includes(jobId) ? current : [...current, jobId]
                  )
                }
              />
            ))}
          </Grid>
        )}

        <Grid
          container
          item
          xs
          direction="column"
          alignItems="stretch"
          justify="center"
          style={{ maxWidth: "960px", width: "100%" }}
        >
          {jobs.length > 0 ? (
            scoredJobs.map(({ job, matchScore }) => {
              return (
                <JobTile
                  key={job._id}
                  job={job}
                  matchScore={matchScore}
                  applied={appliedJobIds.includes(job._id)}
                  onApplied={(jobId) =>
                    setAppliedJobIds((current) =>
                      current.includes(jobId) ? current : [...current, jobId]
                    )
                  }
                />
              );
            })
          ) : (
            <Typography variant="h5" style={{ textAlign: "center" }}>
              No jobs found
            </Typography>
          )}
        </Grid>
        {/* <Grid item>
          <Pagination count={10} color="primary" />
        </Grid> */}
      </Grid>
      <FilterPopup
        open={filterOpen}
        searchOptions={searchOptions}
        setSearchOptions={setSearchOptions}
        handleClose={() => setFilterOpen(false)}
        getData={() => {
          getData();
          setFilterOpen(false);
        }}
      />
    </>
  );
};

export default Home;
