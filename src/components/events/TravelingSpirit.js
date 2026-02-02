import { getFormattedSkyTime } from "../../date-tools/regional-time";

import "./Event.css";

// Reference date: March 16, 2023 was a known TS Thursday at 00:00 PST
// TS visits every 2 weeks from Thursday 00:00 to Sunday 23:59 PST
const TS_REFERENCE_DATE = new Date('2023-03-16T08:00:00Z'); // 00:00 PST = 08:00 UTC

function isTravelingSpiritWeek(currentDate) {
    const msPerWeek = 7 * 24 * 60 * 60 * 1000;
    const diffMs = currentDate.getTime() - TS_REFERENCE_DATE.getTime();
    const weeksSinceReference = Math.floor(diffMs / msPerWeek);
    
    // TS occurs on even weeks from reference (0, 2, 4, ...)
    return weeksSinceReference % 2 === 0;
}

export default function TravelingSpirit({ currentDate }) {
    // Get current day and hour in Sky Time (PST)
    const dayOfWeek = parseInt(getFormattedSkyTime(currentDate, 'i')); // 1=Mon...7=Sun
    const hour = parseInt(getFormattedSkyTime(currentDate, 'H'));
    const minute = parseInt(getFormattedSkyTime(currentDate, 'm'));
    
    const isTSWeek = isTravelingSpiritWeek(currentDate);
    
    // TS is active from Thursday (4) through Sunday (7)
    const isDuringTSVisit = isTSWeek && dayOfWeek >= 4;
    
    let displayText = '';
    let nextEventText = '';
    let isActive = false;
    
    if (isDuringTSVisit) {
        // Currently active - calculate time until Sunday 23:59 PST
        isActive = true;
        const daysLeft = 7 - dayOfWeek;
        const hoursLeft = 23 - hour;
        const minutesLeft = 59 - minute;
        
        if (daysLeft > 0) {
            displayText = `Active Now (${daysLeft}d ${hoursLeft}h left)`;
        } else {
            displayText = `Active Now (${hoursLeft}h ${minutesLeft}m left)`;
        }
        nextEventText = 'Thu - Sun';
    } else {
        // Calculate time until next TS Thursday 00:00 PST
        let daysUntilThursday;
        
        if (isTSWeek) {
            // It's TS week but before Thursday (Mon-Wed)
            daysUntilThursday = 4 - dayOfWeek;
        } else {
            // Not TS week - need to wait until next TS week's Thursday
            // First, find days until this week's Thursday
            const daysToThisThursday = (4 - dayOfWeek + 7) % 7;
            if (daysToThisThursday === 0) {
                // It's Thursday but not TS week, so next TS Thursday is in 14 days
                daysUntilThursday = 14;
            } else {
                // Add 7 days because next week is TS week
                daysUntilThursday = daysToThisThursday + 7;
            }
        }
        
        const hoursUntil = (24 - hour - 1);
        const minutesUntil = 60 - minute;
        
        if (daysUntilThursday > 0) {
            displayText = `${daysUntilThursday}d ${hoursUntil}h`;
        } else {
            displayText = `${hoursUntil}h ${minutesUntil}m`;
        }
        nextEventText = 'Thursday 00:00';
    }
    
    return (
        <tr className="event">
            <td className="notification"></td>
            <td>Traveling Spirit</td>
            <td>{nextEventText}</td>
            <td className={isActive ? 'active-now' : ''}>{displayText}</td>
        </tr>
    );
}
