"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
    createSavedBuild,
    deleteSavedBuild,
    getSavedBuild,
    getSavedBuilds,
    loadSavedBuild,
    updateSavedBuild,
} from "../../api/savedBuildsApi";

import SavedBuildForm from "../saved-builds/SavedBuildForm";
import SavedBuildList from "../saved-builds/SavedBuildList";
import { toast } from "sonner";

import "./SavedBuilds.css";
// import { SquareTextAlignMiddleRightIcon } from "lucide-react";
// import { request } from "node_modules/axios/index.cjs";

function SavedBuildsPage() {

    // Reveal the form
    const [showForm, setShowForm] = useState(false);

    // Closing the form
    const [isClosing, setIsClosing] = useState(false);

    // Form discard confirmation
    const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);

    const [currentBuild, setCurrentBuild] = useState(null);

    // Stores all builds returned by backend
    const [builds, setBuilds] = useState([]);

    // Tracks whether initial request is still running
    const [loading, setLoading] = useState(true);

    // Stores page-level errors
    const [error, setError] = useState("");

    // Stores the notification after Save Current is pressed
    const [saveBuildMessage, setSaveBuildMessage] = useState("");

    // Stores build currently being edited
    const [editingBuild, setEditingBuild] = useState(null);

    // Tracks form submission status
    const [submitting, setSubmitting] = useState(false);

    // Create navigation object
    const router = useRouter();

    // Load saved builds when the page opens
    useEffect(() => {
        loadBuilds();
    }, []);

    useEffect(() => {
        const currentBuildData =
            sessionStorage.getItem("currentBuildToSave");

        if (!currentBuildData) {
            return;
        }

        try {
            const savedCurrentBuild =
                JSON.parse(currentBuildData);

            setCurrentBuild(savedCurrentBuild);
            setShowForm(true);

            toast.info("Current build loaded.  Give it a name and save it below.");
        } catch (error) {
            console.error(
                "Unable to load current build:",
                error
            );
            toast.error("Unable to load current build");
        }

        sessionStorage.removeItem("currentBuildToSave");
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
                requestError.response?.data?.detail ||
                    "Unable to load saved builds."
            );
        } finally {
            setLoading(false);
        }
    }

    function handleEdit(build) {
        setEditingBuild(build);
        setCurrentBuild(null);
        setShowForm(true);
        toast.info("You are now editing this saved build.");
    }

    function requestCloseSavedBuildForm() {
        setShowDiscardConfirm(true);
    }

    function cancelCloseSavedBuildForm() {
        setShowDiscardConfirm(false);
    }

    function ConfirmCloseSavedBuildForm() {
        setShowDiscardConfirm(false);
        setIsClosing(true);

        setTimeout(() => {
            setShowForm(false);
            setIsClosing(false);
            setEditingBuild(null);
            setCurrentBuild(null);
        }, 180);
    }

    function closeAfterSave() {
        setIsClosing(true);

        setTimeout(() => {
            setShowForm(false);
            setIsClosing(false);
            setEditingBuild(null);
            setCurrentBuild(null);
        }, 180);
    }

    // Creates new build or updates selected build
    async function handleSubmit(buildData) {
        setSubmitting(true);

        try {
            if (editingBuild) {
                // Update an existing build
                const updatedBuild = await updateSavedBuild(
                    editingBuild.id,
                    buildData
                );

                toast.success("Existing build updated successfully");
                // Replace old build in local state
                setBuilds((currentBuilds) =>
                    currentBuilds.map((build) =>
                        build.id === updatedBuild.id
                            ? updatedBuild
                            : build
                    )
                );

                // Exit edit mode
                closeAfterSave();
            } else {
                // Create new build
                await createSavedBuild(buildData);
                toast.success("New build saved successfully");
                await loadBuilds();

                // Exit edit mode
                closeAfterSave();
            }
        } catch (error) {
            console.error(
                "Save build failed:",
                error.response?.data || error
            );

            setError(
                error.response?.data ||
                    "Unable to save build."
            );
        } finally {
            setSubmitting(false);
        }
    }

    async function handleLoad(id) {
        try {
            setError("");

            const loadedBuild = await loadSavedBuild(id);

            sessionStorage.setItem(
            "savedBuildToLoad",
            JSON.stringify(loadedBuild)
            );

            toast.success("Build loaded successfully");

            router.push("/build-cost");
        } catch (requestError) {
            setError(
                requestError.response?.data?.detail ||
                    "Unable to load saved build."
            );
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

            // Remove deleted build from local list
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
                requestError.response?.data?.detail ||
                    "Unable to delete saved build."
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
            {saveBuildMessage && (
                <p
                    className="saved-build-success"
                    role="status"
                >
                    {saveBuildMessage}
                </p>
            )}

            <div className="saved-builds-heading">
                <div>
                    <h1>Saved Builds</h1>

                    <p>
                        Create, view, update, and delete your
                        saved printer configurations.
                    </p>
                </div>
                
                <button
                    type="button"
                    className="save-new-build-button"
                    onClick={() => {
                        setEditingBuild(null);
                        setCurrentBuild(null);
                        setIsClosing(false);
                        setShowForm(true);
                    }}
                >
                    Save New Build
                </button>
            </div>
            
            {error && (
                <p className="page-error" role="alert">
                    {error}
                </p>
            )}

            <div className="saved-builds-layout">
                <section className="saved-builds-results">
                    <h2>Your Builds</h2>

                    <SavedBuildList
                        builds={builds}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        onLoad={handleLoad}
                    />
                </section>
            </div>
                
                {/* <button
                    type="button"
                    className="save-new-build-button"
                    onClick={() => {
                        setEditingBuild(null);
                        setCurrentBuild(null);
                        setShowForm(true);
                    }}
                >
                    Save New Build
                </button> */}
                
            {showForm && (
                <div
                    className={`saved-build-modal-backdrop ${
                        isClosing ? "closing" : ""
                    }`}
                    onMouseDown={requestCloseSavedBuildForm}
                >
                    <section   
                        className={`saved-build-modal ${
                            isClosing ? "closing" : ""
                        }`}
                        role="dialog"
                        aria-modal="true"
                        // // aria-labelledby="saved-build-modal-title"
                        aria-label="Saved build form"
                        onMouseDown={(event) => event.stopPropagation()}
                    >
                        <button 
                            type="button"
                            className="saved-build-modal-close"
                            onClick={requestCloseSavedBuildForm}
                            // aria-label="Close saved build form"
                        >
                            ×
                        </button>

                        <SavedBuildForm
                        initialBuild={
                            editingBuild || currentBuild
                        }
                        onSubmit={handleSubmit}
                        onCancel={requestCloseSavedBuildForm}
                        submitting={submitting}
                            />
                    </section>
                </div>
            )}

            {showDiscardConfirm && (
                <div
                    className="discard-confirm-backdrop"
                    onMouseDown={cancelCloseSavedBuildForm}
                >
                    <section
                        className="discard-confirm-modal"
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="discard-confirm-title"
                        onMouseDown={(event) => event.stopPropagation()}
                    >
                        <h2 id="discard-confirmation-title">
                            Discard changes?
                        </h2>

                        <p>
                            Are you sure you want to discard this build?
                            Changes will be lost.
                        </p>

                        <div className="discard-confirm-actions">
                            <button
                                type="button"
                                onClick={cancelCloseSavedBuildForm}
                            >
                                Continue Editing
                            </button>

                            <button
                                type="button"
                                onClick={ConfirmCloseSavedBuildForm}
                            >
                                Discard Changes
                            </button>
                        </div>
                    </section>
                </div>
            )}
        </main>
    );
}

export default SavedBuildsPage;