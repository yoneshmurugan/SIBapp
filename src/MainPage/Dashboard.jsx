import ChapterOverview from './ChapterOverview.jsx';
import Header from './Header.jsx';
import Activity from './Activity.jsx';
import Siteinfo from './SiteInfo.jsx';
import UpcomingEvents from './UpcomingEvents.jsx';
import Graphs from './Graphs.jsx';
import SubmitButtons from './SubmitButtons.jsx';
import UserInfo from './UserInfo.jsx';
import LeaderboardTeaser from './LeaderboardTeaser.jsx';

function Dashboard() {
  return (
    <div className="w-full min-h-screen bg-gray-100 dark:bg-gray-950">
      <div className="
        max-w-7xl mx-auto
        p-3 sm:p-4 lg:p-6
        gap-4 lg:gap-6
        flex flex-col lg:grid lg:grid-cols-12
        auto-rows-min items-stretch lg:items-start
      ">
        {/* Header: Full Width */}
        <div className="order-0 lg:col-span-12 sticky top-0 z-50 bg-gray-100 dark:bg-gray-950/90 backdrop-blur-sm pb-2">
          <Header />
        </div>

        {/* Main Content Area (Left Column on Desktop; transparent on mobile for order-* interleaving) */}
        <div className="contents lg:flex lg:col-span-8 lg:flex-col lg:gap-6">
          <div className="order-2 lg:order-none">
            <ChapterOverview />
          </div>
          <div className="order-3 lg:order-none">
            <LeaderboardTeaser />
          </div>
          <div className="order-4 lg:order-none">
            <Graphs />
          </div>
          <div className="order-6 lg:order-none">
            <UpcomingEvents />
          </div>
        </div>

        {/* Sidebar Area (Right Column on Desktop; transparent on mobile for order-* interleaving) */}
        <div className="contents lg:flex lg:col-span-4 lg:flex-col lg:gap-6">
          <div className="order-1 lg:order-none">
            <UserInfo />
          </div>
          <div className="order-5 lg:order-none">
            <SubmitButtons />
          </div>
          <div className="order-7 lg:order-none">
            <Activity />
          </div>
          <div className="order-8 lg:order-none">
            <Siteinfo />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
