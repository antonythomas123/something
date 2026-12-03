import { Accordion, AccordionDetails, AccordionSummary } from '@mui/material';
import React, { useCallback } from 'react'

function useAccordionExpansion() {
    const [expandedPanels, setExpandedPanels] = React.useState({});

    const handleChange = useCallback((panel) => (event, isExpanded) => {
        setExpandedPanels((prev) => ({ ...prev, [panel]: isExpanded }))

    }, [])

    return { expandedPanels, handleChange }
}

function LeafDetailsList({ details }) {
    const filtered = (details || []).filter((x) => (typeof x === 'string' ? x?.value?.trim() : x?.value))?.filter(x => x?.isVisible);

    return (
        <>
            {filtered?.map((review, index) => (
                <React.Fragment key={index}>
                    <div>
                        <span>{review?.title}</span>
                        <span>{review?.value}</span>
                    </div>
                </React.Fragment>
            ))}
        </>
    )
}

function isLeafArray(arr) {
    return Array.isArray(arr) && arr.length > 0 && arr[0] !== null && 'value' in arr[0];
}

const AccordionItem = ({
    item,
    index,
    totalCount,
    expandedPanels,
    onChange,
    onEdit,
    parentPath = "",
    editText = ""
}) => {
    const panel = parentPath ? `${parentPath}-panel${index}` : `panel${index}`;
    const isFirstItem = index === 0;
    const isLastItem = index === totalCount - 1;

    const levelPrefix = parentPath ? `${parentPath}-panel` : "panel";
    const siblingKeys = Object.keys(expandedPanels).filter(k => {
        if (!k.startsWith(levelPrefix)) return false;
        const rest = k.slice(levelPrefix.length);
        return !rest.includes("-");

    })

    const allExpanded = siblingKeys.length === totalCount && siblingKeys.every((k) => expandedPanels[k]);

    const childDetails = item?.details ?? [];
    const childrenAreLeaves = isLeafArray(childDetails)
    const visibleChildren = childDetails?.filter((x) => x?.isVisible);

    return (
        <div>
            <Accordion
                elevation={0}
                expanded={!!expandedPanels[panel]}
                onChange={onChange(panel)}
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    border: allExpanded ? "none" : "1px solid #e6e7ea",
                    borderRadius: isFirstItem ? '8px 8px 0 0' : isLastItem ? '0 0 8px 8px' : '0',
                    borderBottom: isLastItem ? '1px solid #E6E7EA' : '0px',
                }}
            >
                <AccordionSummary>
                    <div>
                        <span>{item?.title}</span>
                        <span>{item?.subtitle}</span>
                    </div>

                    <div>
                        {onEdit && <button onClick={(e) => {
                            e.stopPropagation();
                            onEdit(item);
                        }}
                        >
                            {editText}
                        </button>
                        }
                    </div>
                </AccordionSummary>

                <AccordionDetails>
                    <div>
                        {childrenAreLeaves ? (
                            <LeafDetailsList details={visibleChildren} />
                        ) : (
                            visibleChildren?.map((child, i) => (
                                <AccordionItem
                                    key={i}
                                    item={child}
                                    index={i}
                                    totalCount={visibleChildren.length}
                                    expandedPanels={expandedPanels}
                                    onChange={onChange}
                                    onEdit={onEdit}
                                    parentPath={panel}
                                    editText={editText}
                                />
                            ))
                        )}
                    </div>
                </AccordionDetails>
            </Accordion>
        </div>
    )
}

function AccordionGroup({ items, onEdit, editText }) {
    const { expandedPanels, handleChange } = useAccordionExpansion();
    const visibleItems = items?.filter((x) => x?.isVisible);

    if (visibleItems?.length === 0) return null;

    return (
        <>
            {visibleItems?.map((item, index) => (
                <AccordionItem
                    key={index}
                    item={item}
                    index={index}
                    totalCount={visibleItems.length}
                    expandedPanels={expandedPanels}
                    onChange={handleChange}
                    onEdit={onEdit}
                    editText={editText}
                />
            ))}
        </>
    )
}

export default AccordionGroup
