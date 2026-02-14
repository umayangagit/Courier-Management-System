import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

export default function AssignRidersButton() {
  const [loading, setLoading] = useState(false);

  const assignRidersManually = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("You must be logged in");
        return;
      }

      await axios.post(
        "http://localhost:5000/api/addpickup/assign-riders",
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      toast.success("Pending pickups assigned successfully");
    } catch (err) {
      console.error(err);
      toast.error("Failed to assign pickups");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button onClick={assignRidersManually} disabled={loading}>
      {loading ? "Assigning..." : "Assign Pending Pickups"}
    </button>
  );
}
