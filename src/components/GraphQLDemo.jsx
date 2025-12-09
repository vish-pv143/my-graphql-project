import React, { useEffect, useState } from "react";
import {
  ApolloClient,
  InMemoryCache,
  HttpLink,
  gql,
} from "@apollo/client";
import { ApolloProvider, useQuery, useMutation } from "@apollo/client/react";

// --------------------------------
// APOLLO CLIENT SETUP
// --------------------------------
const client = new ApolloClient({
  link: new HttpLink({ uri: "https://graphqlzero.almansi.me/api" }),
  cache: new InMemoryCache(),
});

// --------------------------------
// GRAPHQL QUERIES & MUTATIONS
// --------------------------------
const GET_USERS = gql`
  query GetUsers {
    users(options: { paginate: { page: 1, limit: 5 } }) {
      data {
        id
        name
        email
      }
    }
  }
`;

const UPDATE_USER = gql`
  mutation UpdateUser($id: ID!, $name: String!) {
    updateUser(id: $id, input: { name: $name }) {
      id
      name
      email
    }
  }
`;

const DELETE_USER = gql`
  mutation DeleteUser($id: ID!) {
    deleteUser(id: $id)
  }
`;

// --------------------------------
// USERS COMPONENT
// --------------------------------
function Users() {
  const { loading, error, data } = useQuery(GET_USERS);
  const [users, setUsers] = useState([]);

  const [updateUser, { loading: updating }] = useMutation(UPDATE_USER);
  const [deleteUser, { loading: deleting }] = useMutation(DELETE_USER);

  // Copy data into UI state
  useEffect(() => {
    if (data?.users?.data) {
      setUsers(data.users.data);
    }
  }, [data]);

  // -------- UPDATE USER --------
  const handleUpdate = async (id) => {
    const newName = window.prompt("Enter new name:", "Updated Name");
    if (!newName) return;

    await updateUser({ variables: { id, name: newName } });

    // Update UI manually
    setUsers((prev) =>
      prev.map((user) => (user.id === id ? { ...user, name: newName } : user))
    );
  };

  // -------- DELETE USER --------
  const handleDelete = async (id) => {
    const confirm = window.confirm("Are you sure?");
    if (!confirm) return;

    await deleteUser({ variables: { id } });

    // Remove from UI
    setUsers((prev) => prev.filter((user) => user.id !== id));
  };

  if (loading) return <p>Loading users...</p>;
  if (error) return <p>Error: {error.message}</p>;

  return (
    <div style={{ marginTop: "20px" }}>
      <h3>User List (Query + Update + Delete)</h3>

      {updating && <p>Updating user...</p>}
      {deleting && <p>Deleting user...</p>}

      <ul style={{ paddingLeft: 0, listStyle: "none" }}>
        {users.map((user) => (
          <li
            key={user.id}
            style={{
              border: "1px solid #ddd",
              borderRadius: "6px",
              padding: "10px",
              marginBottom: "10px",
            }}
          >
            <strong>{user.name}</strong> — {user.email}

            <div style={{ marginTop: "8px" }}>
              <button onClick={() => handleUpdate(user.id)}>Update</button>

              <button
                onClick={() => handleDelete(user.id)}
                style={{
                  marginLeft: "10px",
                  background: "red",
                  color: "white",
                  border: "none",
                  padding: "5px 10px",
                  borderRadius: "4px",
                }}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

// --------------------------------
// MAIN PROVIDER COMPONENT
// --------------------------------
export default function GraphQLDemo() {
  return (
    <ApolloProvider client={client}>
      <div style={{ padding: "20px" }}>
        <h2>GraphQL + Apollo Client Demo</h2>
        <p style={{ color: "#555" }}>
          This demo uses GraphQLZero API with local UI updates for mutations.
        </p>
        <Users />
      </div>
    </ApolloProvider>
  );
}
