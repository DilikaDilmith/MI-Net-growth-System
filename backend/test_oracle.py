
import oracledb
from getpass import getpass

try:
    print("Connecting to Oracle Database...")

    password = getpass("Enter Oracle password: ")

    connection = oracledb.connect(
        user="MI_NET_GROWTH_USER",
        password=password,
        dsn="localhost:1521/FREEPDB1"
    )

    cursor = connection.cursor()

    cursor.execute("""
        SELECT USER,
               SYS_CONTEXT('USERENV', 'CON_NAME')
        FROM DUAL
    """)

    result = cursor.fetchone()

    print("\nConnection successful!")
    print("Database User:", result[0])
    print("Container:", result[1])

    cursor.close()
    connection.close()

except Exception as error:
    print("\nConnection failed!")
    print(error)
