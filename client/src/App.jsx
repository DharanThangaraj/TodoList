import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [users, setUsers] = useState([]);
  const [filterUser, setFilterUser] = useState([]);
  const [datauser, setdatauser] = useState({ name: "", age: "", city: "" });
  const [ismodalopen, setmodelopen] = useState(false);
  const [editId, setEditId] = useState(null); // For editing

  // Fetch all users
  const getAllUser = async () => {
    try {
      const res = await axios.get("http://localhost:5000/user");
      setUsers(res.data);
      setFilterUser(res.data);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  useEffect(() => {
    getAllUser();
  }, []);

  // Search
  const handleSearch = (e) => {
    const searchValue = e.target.value.toLowerCase();
    const filtered = users.filter(
      (user) =>
        user.name.toLowerCase().includes(searchValue) ||
        user.city.toLowerCase().includes(searchValue)
    );
    setFilterUser(filtered);
  };

  // Delete
  const handleDelete = async (id) => {
    const confirmation = window.confirm("Confirm do you want to delete?");
    if (!confirmation) return;

    try {
      const res = await axios.delete(`http://localhost:5000/user/${id}`);
      setUsers(res.data);
      setFilterUser(res.data);
    } catch (err) {
      console.error("Error deleting user:", err);
    }
  };

  // Add user modal
  const handleAdd = () => {
    setdatauser({ name: "", age: "", city: "" });
    setEditId(null);
    setmodelopen(true);
  };

  // Edit user modal
  const handleEdit = (user) => {
    setdatauser({ name: user.name, age: user.age, city: user.city });
    setEditId(user.id);
    setmodelopen(true);
  };

  // Cancel modal
  const handlecancel = () => {
    setmodelopen(false);
    setdatauser({ name: "", age: "", city: "" });
    setEditId(null);
  };

  // Submit (Add / Edit)
  const handlesubmit = async (e) => {
    e.preventDefault();
    if (!datauser.name || !datauser.age || !datauser.city) {
      alert("Please fill all fields");
      return;
    }

    try {
      if (editId) {
        // EDIT
        const res = await axios.patch(
          `http://localhost:5000/user/${editId}`,
          datauser
        );

        setUsers((prev) => prev.map((u) => (u.id === editId ? res.data : u)));
        setFilterUser((prev) =>
          prev.map((u) => (u.id === editId ? res.data : u))
        );
      } else {
        // ADD
        const res = await axios.post("http://localhost:5000/user", datauser);
        setUsers((prev) => [...prev, res.data]);
        setFilterUser((prev) => [...prev, res.data]);
      }

      setmodelopen(false);
      setdatauser({ name: "", age: "", city: "" });
      setEditId(null);
    } catch (err) {
      console.error("Error submitting user:", err);
    }
  };

  return (
    <div>
      <h1>CRUD APPLICATION</h1>

      <div className="top-controls">
        <input
          type="search"
          placeholder="Search user..."
          onChange={handleSearch}
        />
        <button onClick={handleAdd}>ADD USER</button>
      </div>

      <table border="1" cellPadding="5" cellSpacing="0">
        <thead>
          <tr>
            <th>ID</th>
            <th>NAME</th>
            <th>AGE</th>
            <th>CITY</th>
            <th>ACTIONS</th>
          </tr>
        </thead>
        <tbody>
          {filterUser.length > 0 ? (
            filterUser.map((user) => (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td>{user.name}</td>
                <td>{user.age}</td>
                <td>{user.city}</td>
                <td>
                  <button onClick={() => handleEdit(user)}>EDIT</button>
                  <button onClick={() => handleDelete(user.id)}>DELETE</button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5">No users found</td>
            </tr>
          )}
        </tbody>
      </table>

      {ismodalopen && (
        <div className="modal">
          <div className="modal-content">
            <span onClick={handlecancel}>&times;</span>
            <h2>{editId ? "EDIT USER" : "ADD USER"}</h2>

            <label>NAME</label>
            <input
              type="text"
              value={datauser.name}
              onChange={(e) =>
                setdatauser({ ...datauser, name: e.target.value })
              }
            />

            <label>AGE</label>
            <input
              type="text"
              value={datauser.age}
              onChange={(e) =>
                setdatauser({ ...datauser, age: e.target.value })
              }
            />

            <label>CITY</label>
            <input
              type="text"
              value={datauser.city}
              onChange={(e) =>
                setdatauser({ ...datauser, city: e.target.value })
              }
            />

            <button onClick={handlesubmit}>
              {editId ? "UPDATE" : "SUBMIT"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
