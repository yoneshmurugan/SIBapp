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
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 pt-3 sm:pt-4 lg:pt-6 pb-6">
        {/* Header: Always rendered at the top outside grid reordering */}
        <div className="sticky top-0 z-50 bg-gray-100/90 dark:bg-gray-950/90 backdrop-blur-sm pb-2 mb-4 lg:mb-6">
          <Header />
        </div>

        <div className="
          gap-4 lg:gap-6
          grid grid-cols-1 lg:grid-cols-12
          auto-rows-min
        ">
          {/* Main Content Area (Left Column on Desktop; interleaved via order-* on Mobile) */}
          <div className="contents lg:col-span-8 lg:flex lg:flex-col lg:gap-6">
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

          {/* Sidebar Area (Right Column on Desktop; interleaved via order-* on Mobile) */}
          <div className="contents lg:col-span-4 lg:flex lg:flex-col lg:gap-6">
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
    </div>
  );
}

export default Dashboard;
