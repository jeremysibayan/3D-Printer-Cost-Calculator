import React from "react";
import SavedBuildCard from "./SavedBuildCard";


function SavedBuildList({builds, onEdit, onDelete, onLoad})
{
    if (builds.length == 0) {
        return (
            <div className="empty-message">
                <h2>No Saved Builds</h2>
                <p>You do not have any saved builds yet.</p>
            </div>
        );
    }

    return (
        <section className="saved-builds-list">
            {builds.map((build) => (
                <SavedBuildCard
                    key={build.id}
                    build={build}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onLoad={onLoad}
                />
            ))}
        </section>
    );
}

export default SavedBuildList;