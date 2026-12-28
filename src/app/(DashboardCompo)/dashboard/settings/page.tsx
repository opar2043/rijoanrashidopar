import UsersTable from "@/components/Dashboard/UsersTable";
import ResumeSetting from "@/components/Dashboard/ResumeSetting";
import SocialSetting from "@/components/Dashboard/SocialSetting";

const SettingsPage = () => {
  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div className="border-l-4 border-primary pl-4 md:pl-6">
          <h1 className="text-2xl md:text-3xl font-bold text-white uppercase tracking-tight">
            User <span className="text-primary">Management</span>
          </h1>
          <p className="text-secondary text-[10px] md:text-sm font-black uppercase tracking-[0.2em] mt-1 opacity-70">
            All registered platform users
          </p>
        </div>
      </div>

      <ResumeSetting />

      <SocialSetting />
      
      <div className="pt-8 border-t border-white/10">
        <div className="border-l-4 border-primary pl-4 md:pl-6 mb-8">
          <h2 className="text-2xl font-bold text-white uppercase tracking-tight">
            Users
          </h2>
        </div>
        <UsersTable />
      </div>
    </div>
  );
};

export default SettingsPage;
