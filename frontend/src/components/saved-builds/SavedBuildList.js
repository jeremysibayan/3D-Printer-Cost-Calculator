import React from "react";
import SavedBuildCard from "./SavedBuildCard";


function SavedBuildList({builds, onEdit, onDelete})
{
    if (builds.length == 0) {
        return (
            <p className="empty-message">
                You do not have any saved builds yet.
            </p>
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
                />
            ))}
        </section>
    );
}

export default SavedBuildList;