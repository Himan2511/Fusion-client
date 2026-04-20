import React from "react";
import PropTypes from "prop-types";
import { Paper } from "@mantine/core";

function Faculty({ branch }) {
  // Map internal branch codes to their subdomain if needed
  let subdomain = branch.toLowerCase();
  if (branch === "DS") subdomain = "design";
  if (branch === "Natural Science") subdomain = "ns";
  if (branch === "Liberal Arts") subdomain = "la";

  const officialUrl = `https://${subdomain}.iiitdmj.ac.in/faculty.php`;

  return (
    <Paper
      shadow="sm"
      radius="md"
      mt="md"
      withBorder
      style={{ overflow: "hidden", height: "80vh" }}
    >
      <iframe
        src={officialUrl}
        title={`Official Faculty Directory for ${branch}`}
        width="100%"
        height="100%"
        style={{ border: "none" }}
        sandbox="allow-scripts allow-same-origin allow-popups"
      />
    </Paper>
  );
}

Faculty.propTypes = {
  branch: PropTypes.string.isRequired,
};

export default Faculty;
