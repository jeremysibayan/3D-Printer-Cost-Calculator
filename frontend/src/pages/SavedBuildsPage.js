import React, { useEffect, useState } from "react";

import {
    createSavedBuild,
    deleteSavedBuild,
    getSavedBuild,
    getSavedBuilds,
    updateSavedBuild,
} from "../api/savedBuildsApi";

import SavedBuildForm from "../components/saved-builds/SavedBuildForm";
import SavedBuildList from "../components/saved-builds/SavedBuildList";

import "./SavedBuilds.css";

function SavedBuildsPage() {
    // Stores all builds returned by backend
    const [builds, setBuilds] = useState([]);

    // Tracks whether initial request is still running
    const [loading, setLoading] = useState(true);

    // Stores page-level errors
    const [error, setError] = useState("");

    // Stores build currently being edited
    const [editingBuild, setEditingBuild] = useState(null);

    // Tracks form submission status.
    const [submitting, setSubmitting] = useState(false);

    // Load saved builds when the page opens
    useEffect(() => {
        loadBuilds();
    }, []);
    
    // Retrieve saved builds from backend
    async function loadBuilds() {
        try {
            setLoading(true);
            setError("");

            const data = await getSavedBuilds();
            setBuilds(data);
        } catch (requestError) {
            setError(
                requestError.response?.data?.detail || "Unable to load saved builds."
            );
        } finally {
            setLoading(false);
        }
    }

    // Creates new build or updates selected build
    async function handleSubmit(buildData) {
        setSubmitting(true);

        try {
            if (editingBuild) {
                // Update an existing build
                const updatedBuild = await updateSavedBuild(editingBuild.id, buildData);

                // Replace old build in local state
                setBuilds((currentBuilds) =>
                    currentBuilds.map((build) =>
                        build.id === updatedBuild.id ? updatedBuild : build
                    )
                );

                // Exit edit mode
                setEditingBuild(null);
            } else {
                // Create new build
                const newBuild = await createSavedBuild(buildData);

                await loadBuilds();
            }
        } catch (error) {
            setError(
                error.response?.data?.detail ||
                "Unable to save build."
            );
        } finally {
            setSubmitting(false);
        }
    }
   
    async function handleDelete(id) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this saved build?"
        );

        if (!confirmed) {
            return;
        }

        try {
            setError("");

            await deleteSavedBuild(id);

            // Remove deleted build from loca list
            setBuilds((currentBuilds) =>
                currentBuilds.filter(
                    (build) => build.id !== id
                )
            );

            if (editingBuild?.id === id) {
                setEditingBuild(null);
            }
        } catch (requestError) {
            setError(
                requestError.response?.data?.detail || "Unable to delete saved build."
            );
        }
    }

    if (loading) {
        return (
            <main className="saved-builds-page">
                <p>Loading saved builds...</p>
            </main>
        );
    }

    return (
        <main className="saved-builds-page">
            <div className="saved-builds-heading">
                <h1>Saved Builds</h1>


                <p>
                    Create, view, update, and delete your saved printer configurations.
                </p>
            </div>

            {error && (
                <p className="page-error" role="alert">
                    {error}
                </p>
            )}

            <div className="saved-builds-layout">
                <SavedBuildForm
                    initialBuild={editingBuild}
                    onSubmit={handleSubmit}
                    onCancel={() => setEditingBuild(null)}
                    submitting={submitting}
                />

                <section className="saved-builds-results">
                    <h2>Your Builds</h2>

                    <SavedBuildList
                        builds={builds}
                        onEdit={setEditingBuild}
                        onDelete={handleDelete}
                    />
                </section>
            </div>
        </main>
    );
}

export default SavedBuildsPage;