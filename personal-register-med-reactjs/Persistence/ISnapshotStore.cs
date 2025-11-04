namespace PersonalRegister.Persistence;

public interface ISnapshotStore<T>
{
    void Write(IEnumerable<T> items);
    IEnumerable<T> Read();
}